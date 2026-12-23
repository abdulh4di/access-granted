/**
 * Courses sold on the site. Add a course here and give it a page at
 * src/app/(site)/courses/<slug>/page.tsx; the nav and footer
 * menus and the sitemap pick it up from this list.
 */
export type Course = {
  slug: string;
  title: string;
  /** short description; not shown since the courses list page was removed */
  summary: string;
  /** card photo, under /public; kept for a future list page */
  image: string;
  imageAlt: string;
  /** whole pounds; null until the client confirms it ("Price on request") */
  price: number | null;
  duration: string;
  /** ISO 8601 duration for schema.org, e.g. "P1D" */
  workload: string;
  /**
   * Stripe Payment Link (https://buy.stripe.com/...). Public, not a secret.
   * Leave empty to hide the "Book Now" button; the enquire button stays.
   */
  paymentUrl: string;
  /**
   * Not bookable yet: the page shows "Coming soon", buying is replaced by
   * registering interest (WhatsApp), and the nav and footer flag it.
   */
  comingSoon?: boolean;
};

export const COURSES: Course[] = [
  {
    slug: "introduction-to-locksmithing",
    title: "Introduction to Locksmithing",
    summary:
      "Try auto locksmithing before investing thousands. This one-day beginner course introduces modern vehicle security, lock picking, safe non-destructive entry, specialist tools and the realities of working in the trade.",
    image: "/assets/images/store-locksmithing-practice-bench.webp",
    imageAlt:
      "A lock practice board with lock picks, car keys and a key-cutting machine on a workshop bench",
    price: 499,
    duration: "1 full day",
    workload: "P1D",
    paymentUrl: "",
  },
  {
    slug: "full-auto-locksmith-training",
    title: "Full Auto Locksmith Training Course",
    summary:
      "Four days of hands-on professional training: transponder keys, vehicle entry, all-keys-lost jobs, key programming and how to start and run your own auto locksmith business, with a recognised qualification.",
    image: "/assets/images/course-tools-equipment.webp",
    imageAlt:
      "A key-cutting machine, key programmer, lock picks and car keys laid out",
    price: 2499,
    duration: "4 full days",
    workload: "P4D",
    paymentUrl: "",
    comingSoon: true,
  },
];

export const coursePath = (c: Course) => `/courses/${c.slug}`;

export function getCourse(slug: string): Course {
  const course = COURSES.find((c) => c.slug === slug);
  if (!course) throw new Error(`Unknown course: ${slug}`);
  return course;
}

/** WhatsApp chat with an enquiry about this course already typed in. */
export const courseEnquireUrl = (course: Course) =>
  `https://wa.me/447777474195?text=${encodeURIComponent(
    course.comingSoon
      ? `Hi, I'd like to register my interest in the ${course.title}.`
      : `Hi, I'd like to enquire about availability for the ${course.title} course.`,
  )}`;

/** Where "Buy now" goes: Stripe once there's a Payment Link, else the enquiry. */
export const courseBuyUrl = (course: Course) =>
  (!course.comingSoon && course.paymentUrl) || courseEnquireUrl(course);

/** "£499", or "Price on request" while the client hasn't set one. */
export const coursePrice = (course: Course) =>
  course.price === null ? "Price on request" : `£${course.price}`;

/** Button wording: "Buy now" once there's a price, otherwise "Enquire now". */
export const courseBuyLabel = (course: Course) =>
  course.price === null ? "Enquire now" : "Buy now";
