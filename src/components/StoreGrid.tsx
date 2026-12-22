import Link from "next/link";
import styles from "./StoreGrid.module.css";
import { COURSES, courseBuyUrl, coursePath } from "@/lib/courses";

/** Every course on the Courses page, as product cards with a Buy now button. */
export default function StoreGrid() {
  return (
    <section className={styles.store}>
      <div className={`container ${styles.inner}`}>
        <h2 className={styles.heading}>Training Courses</h2>
        <ul className={styles.grid}>
          {COURSES.map((c) => (
            <li key={c.slug} className={styles.card}>
              <Link href={coursePath(c)} className={styles.media}>
                <img src={c.image} alt={c.imageAlt} width={2000} height={1129} />
              </Link>
              <div className={styles.row}>
                <h3 className={styles.title}>
                  <Link href={coursePath(c)}>{c.title}</Link>
                </h3>
                <p className={styles.meta}>
                  <span className={styles.price}>£{c.price}</span>
                  <span className={styles.duration}>{c.duration}</span>
                </p>
              </div>
              <p className={styles.summary}>{c.summary}</p>
              <Link href={coursePath(c)} className={styles.more}>
                View more information
              </Link>
              {/* Stripe once the course has a Payment Link; until then the
                  WhatsApp enquiry. */}
              <a
                href={courseBuyUrl(c)}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.buy}
              >
                Buy now
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
