import styles from "./FloatingBuy.module.css";
import { courseBuyUrl, coursePrice, type Course } from "@/lib/courses";

/**
 * Floating checkout (cart) button stacked above the WhatsApp button, for course pages
 * only. Goes to the course's Stripe Payment Link, or the WhatsApp enquiry
 * until one is set.
 */
export default function FloatingBuy({ course }: { course: Course }) {
  if (course.comingSoon) return null; // nothing to buy yet

  return (
    <a
      href={courseBuyUrl(course)}
      className={styles.fab}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={
        course.price === null
          ? `Enquire about the ${course.title} course`
          : `Buy the ${course.title} course – ${coursePrice(course)}`
      }
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="8" cy="21" r="1" />
          <circle cx="19" cy="21" r="1" />
          <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </g>
      </svg>
    </a>
  );
}
