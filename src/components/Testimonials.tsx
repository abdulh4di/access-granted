import Link from "next/link";
import styles from "./Testimonials.module.css";
import TestimonialsTrack from "./TestimonialsTrack";
import { getGoogleReviews } from "@/lib/reviews";
import TestimonialsReveal from "./TestimonialsReveal";

const MAX_REVIEWS = 8; // show the 8 most recent

export default async function Testimonials() {
  const { reviews: testimonials } = await getGoogleReviews(MAX_REVIEWS);

  if (testimonials.length === 0) return null;

  return (
    <section className={styles.testimonials} id="testimonials">
      <div className={`container ${styles.inner}`}>
        <div className={styles.head} data-tst-head>
          <div className={styles.headText}>
            <span className="eyebrow" data-tst-eyebrow>
              Testimonials
            </span>
            <h2 className={styles.heading} data-tst-heading>
              What Our <br className={styles.mobileBr} />Customers Say
            </h2>
          </div>
          <Link
            href="/reviews"
            className={`btn btn-primary ${styles.reviewsBtn}`}
            data-tst-btn
          >
            View All Reviews
          </Link>
        </div>

        <TestimonialsTrack testimonials={testimonials} />
      </div>

      <TestimonialsReveal />
    </section>
  );
}
