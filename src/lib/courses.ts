/**
 * Courses sold on the site. Add a course here and give it a page at
 * src/app/(site)/courses/<slug>/page.tsx; the Courses page and the sitemap pick
 * it up from this list.
 */
export type Course = {
  slug: string;
  title: string;
  /** shown on the Courses page card */
  summary: string;
  /** Courses page card photo, under /public */
  image: string;
  imageAlt: string;
  /** whole pounds */
  price: number;
  duration: string;
  /** ISO 8601 duration for schema.org, e.g. "P1D" */
  workload: string;
  /**
   * Stripe Payment Link (https://buy.stripe.com/...). Public, not a secret.
   * Leave empty to hide the "Book Now" button; the enquire button stays.
   */
  paymentUrl: string;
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
    `Hi, I'd like to enquire about availability for the ${course.title} course.`,
  )}`;

/** Where "Buy now" goes: Stripe once there's a Payment Link, else the enquiry. */
export const courseBuyUrl = (course: Course) =>
  course.paymentUrl || courseEnquireUrl(course);
