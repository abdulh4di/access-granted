"use client";

import { useCallback, useState } from "react";
import styles from "./ReviewsList.module.css";
import tstStyles from "./Testimonials.module.css";
import {
  GoogleLogo,
  ReviewModal,
  StarRating,
  useTruncation,
  type Testimonial,
} from "./TestimonialsTrack";

/**
 * The /reviews grid: equal-sized cards with the text clamped to 4 lines (the
 * full text stays in the HTML for search engines). Long reviews get the same
 * "Read more" popup as the homepage marquee.
 */
export default function ReviewsGrid({ reviews }: { reviews: Testimonial[] }) {
  const [selected, setSelected] = useState<Testimonial | null>(null);
  const { truncated, setRef } = useTruncation();
  const close = useCallback(() => setSelected(null), []);

  return (
    <>
      <ul className={styles.grid}>
        {reviews.map((r, i) => (
          <li key={`${r.author}-${i}`} className={styles.card} data-reveal-block>
            <StarRating rating={r.rating} />
            <div className={tstStyles.textGroup}>
              <p className={tstStyles.text} ref={setRef(i)}>
                {r.text}
              </p>
              {truncated[i] && (
                <button
                  type="button"
                  className={tstStyles.readMore}
                  onClick={() => setSelected(r)}
                >
                  Read more
                </button>
              )}
            </div>
            <div className={styles.author}>
              <GoogleLogo />
              <span className={styles.authorMeta}>
                <span className={styles.authorName}>{r.author}</span>
                <span className={styles.authorDate}>{r.date}</span>
              </span>
            </div>
          </li>
        ))}
      </ul>

      <ReviewModal review={selected} onClose={close} />
    </>
  );
}
