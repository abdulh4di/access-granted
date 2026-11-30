import { unstable_cache } from "next/cache";

// Live Google reviews, shared by the homepage marquee and the /reviews page.
// Primary source: the Google Business Profile API (every review, newest first,
// straight from Google). Fallback: Featurable, used when the GBP env vars are
// missing (local dev, previews) or Google errors, so the section never empties.
// Both are cached for 6h, so new reviews appear automatically.
const REVALIDATE = 21600;

const FEATURABLE_URL =
  "https://api.featurable.com/v2/widgets/d6340c66-76da-4a4a-bcdc-15203baebac3";

export const GOOGLE_REVIEWS_URL =
  "https://www.google.com/maps?cid=7525167148975767354";

export interface Review {
  text: string;
  author: string;
  date: string;
  rating: number;
}

export interface GoogleReviews {
  reviews: Review[];
  /** Overall rating and total review count on the Google listing, when the feed reports them. */
  rating?: number;
  total?: number;
}

/** Cached form: dates stay ISO so "3 days ago" is worked out at render time. */
interface RawReview {
  text: string;
  author: string;
  publishedAt: string;
  rating: number;
}

interface RawReviews {
  reviews: RawReview[];
  rating?: number;
  total?: number;
}

const RTF = new Intl.RelativeTimeFormat("en-GB", { numeric: "always" });

// "3 days ago" / "12 days ago" / "1 month ago".
function relativeDate(iso: string): string {
  const seconds = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return RTF.format(-minutes, "minute");

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return RTF.format(-hours, "hour");

  const days = Math.floor(hours / 24);
  if (days < 30) return RTF.format(-days, "day");

  const months = Math.floor(days / 30.44);
  if (months < 12) return RTF.format(-Math.max(1, months), "month");

  return RTF.format(-Math.max(1, Math.floor(days / 365.25)), "year");
}

const clean = (text: string) => text.replace(/\s+/g, " ").trim();

/* ---------------- Google Business Profile API ---------------- */

const STARS: Record<string, number> = { ONE: 1, TWO: 2, THREE: 3, FOUR: 4, FIVE: 5 };

interface GbpReview {
  reviewer?: { displayName?: string; isAnonymous?: boolean };
  starRating?: string;
  comment?: string;
  createTime: string;
}

// Google prefixes auto-translated reviews with "(Translated by Google) …
// (Original) …". Show what the customer actually wrote.
function originalText(comment: string): string {
  const marker = "(Original)";
  const i = comment.indexOf(marker);
  return i === -1 ? comment : comment.slice(i + marker.length);
}

async function fetchFromGoogle(): Promise<RawReviews | null> {
  const env = (name: string) => process.env[name]?.trim();
  const clientId = env("GBP_CLIENT_ID");
  const clientSecret = env("GBP_CLIENT_SECRET");
  const refreshToken = env("GBP_REFRESH_TOKEN");
  const accountId = env("GBP_ACCOUNT_ID");
  const locationId = env("GBP_LOCATION_ID");
  if (!clientId || !clientSecret || !refreshToken || !accountId || !locationId) {
    return null;
  }

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type: "refresh_token",
    }),
    cache: "no-store",
  });
  if (!tokenRes.ok) {
    console.error(`[reviews] Google token refresh failed: ${tokenRes.status}`);
    return null;
  }
  const { access_token: accessToken } = await tokenRes.json();

  const base = `https://mybusiness.googleapis.com/v4/accounts/${accountId}/locations/${locationId}/reviews`;
  const all: GbpReview[] = [];
  let rating: number | undefined;
  let total: number | undefined;
  let pageToken: string | undefined;

  // 50 per page (the API max); 10 pages covers 500 reviews.
  for (let page = 0; page < 10; page++) {
    const url = new URL(base);
    url.searchParams.set("pageSize", "50");
    url.searchParams.set("orderBy", "updateTime desc");
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
    if (!res.ok) {
      console.error(`[reviews] Google reviews request failed: ${res.status}`);
      return null;
    }
    const data = await res.json();
    all.push(...(data.reviews ?? []));
    rating ??= data.averageRating;
    total ??= data.totalReviewCount;
    pageToken = data.nextPageToken;
    if (!pageToken) break;
  }

  return {
    // Star-only ratings (no comment) aren't shown as cards; they still count in the total.
    reviews: all
      .filter((r) => r.comment?.trim())
      .map((r) => ({
        text: clean(originalText(r.comment!)),
        author:
          r.reviewer?.isAnonymous || !r.reviewer?.displayName
            ? "Anonymous"
            : r.reviewer.displayName,
        publishedAt: r.createTime,
        rating: STARS[r.starRating ?? ""] ?? 5,
      })),
    rating: typeof rating === "number" ? rating : undefined,
    total: typeof total === "number" ? total : undefined,
  };
}

/* ---------------- Featurable (fallback) ---------------- */

interface FeaturableReview {
  author: { name: string };
  text: string;
  rating: { value: number };
  publishedAt: string;
}

async function fetchFromFeaturable(): Promise<RawReviews> {
  const res = await fetch(FEATURABLE_URL, { cache: "no-store" });
  if (!res.ok) return { reviews: [] };
  const data = await res.json();
  const raw: FeaturableReview[] = data?.widget?.reviews ?? [];
  const summary = data?.widget?.gbpLocationSummary;

  return {
    reviews: raw
      .filter((r) => r?.text)
      .map((r) => ({
        text: clean(r.text),
        author: r.author?.name ?? "Anonymous",
        publishedAt: r.publishedAt,
        rating: r.rating.value,
      })),
    rating: typeof summary?.rating === "number" ? summary.rating : undefined,
    total:
      typeof summary?.reviewsCount === "number" ? summary.reviewsCount : undefined,
  };
}

/* ---------------- Public API ---------------- */

const loadReviews = unstable_cache(
  async (): Promise<RawReviews> => {
    try {
      const google = await fetchFromGoogle();
      if (google && google.reviews.length > 0) return google;
    } catch (err) {
      console.error("[reviews] Google reviews error", err);
    }
    try {
      return await fetchFromFeaturable();
    } catch {
      return { reviews: [] };
    }
  },
  ["google-reviews-v2"],
  { revalidate: REVALIDATE },
);

/** Newest first. Pass a limit to keep only the most recent reviews. */
export async function getGoogleReviews(limit?: number): Promise<GoogleReviews> {
  const { reviews, rating, total } = await loadReviews();

  return {
    reviews: [...reviews]
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      )
      .slice(0, limit)
      .map((r) => ({
        text: r.text,
        author: r.author,
        date: relativeDate(r.publishedAt),
        rating: r.rating,
      })),
    rating,
    total,
  };
}
