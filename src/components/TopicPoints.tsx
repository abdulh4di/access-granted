"use client";

import { useId, useState } from "react";
import styles from "./CourseDetails.module.css";

/**
 * A topic card's bullet list. On tablets and phones only the first point
 * shows, with a "See more" button that opens the rest; on desktop the
 * full list always shows and the button is hidden (CSS).
 */
export default function TopicPoints({ points }: { points: string[] }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const canCollapse = points.length > 1;

  const [first, ...rest] = points;

  return (
    <>
      <ul className={styles.topicPoints}>
        <li>{first}</li>
      </ul>
      {canCollapse && (
        // Rows animate 0fr -> 1fr for a smooth height change (tablets and
        // phones only; on desktop it is always open).
        <div
          id={id}
          className={`${styles.pointsMore} ${open ? styles.pointsMoreOpen : ""}`}
        >
          <div className={styles.pointsMoreInner}>
            <ul className={`${styles.topicPoints} ${styles.pointsRest}`}>
              {rest.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
      {canCollapse && (
        <button
          type="button"
          className={styles.seeMore}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "See less" : "See more"}
          <svg
            viewBox="0 0 20 20"
            width="18"
            height="18"
            aria-hidden="true"
            focusable="false"
            className={open ? styles.seeMoreOpen : undefined}
          >
            <path
              fill="currentColor"
              d="M13.5775 7.74417L10 11.3217L6.4225 7.74417L5.24417 8.9225L10 13.6783L14.7558 8.9225L13.5775 7.74417Z"
            />
          </svg>
        </button>
      )}
    </>
  );
}
