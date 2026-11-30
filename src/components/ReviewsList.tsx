import styles from "./ReviewsList.module.css";
import SectionReveal from "./SectionReveal";
import { StarRating } from "./TestimonialsTrack";
import ReviewsGrid from "./ReviewsGrid";
import { GOOGLE_REVIEWS_URL, getGoogleReviews } from "@/lib/reviews";

/**
 * Every review from the Google feed, in full, as plain text on the page — so
 * visitors and search engines can read what customers actually said.
 */
export default async function ReviewsList() {
  const { reviews, rating, total } = await getGoogleReviews();

  if (reviews.length === 0) return null;

  return (
    <section className={styles.reviews} id="reviews" data-reveal-block-rows>
      <div className={`container ${styles.inner}`}>
        {rating !== undefined && total !== undefined && (
          <div className={styles.summary} data-reveal-block>
            <div className={styles.score}>
              <span className={styles.scoreValue}>{rating.toFixed(1)}</span>
              <div className={styles.scoreMeta}>
                <StarRating rating={Math.round(rating)} />
                <span className={styles.scoreText}>
                  Rated {rating.toFixed(1)} out of 5.0 from {total} Google reviews
                </span>
              </div>
            </div>
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-primary"
            >
              Read All Reviews on Google
            </a>
          </div>
        )}

        <ReviewsGrid reviews={reviews} />
      </div>

      <SectionReveal />
    </section>
  );
}
