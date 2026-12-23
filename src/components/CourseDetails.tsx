import styles from "./CourseDetails.module.css";
import { courseBuyUrl, coursePrice, type Course } from "@/lib/courses";
import SectionReveal from "./SectionReveal";
import TopicPoints from "./TopicPoints";

interface CourseDetailsProps {
  course: Course;
  /** First card: what the course is. */
  overview: { title: string; text: React.ReactNode };
  /** Second card's text, under the price and length. */
  intro: React.ReactNode;
  /** The rest of the page's sections. */
  children: React.ReactNode;
}

function CardIcon({ children }: { children: React.ReactNode }) {
  return (
    <span className={styles.cardIcon} aria-hidden="true">
      <svg viewBox="0 0 24 24" width="22" height="22" focusable="false">
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {children}
        </g>
      </svg>
    </span>
  );
}

/**
 * A course page body: an opening panel with an overview card and a price
 * card (price and length, intro), then the page's own
 * sections.
 */
export default function CourseDetails({
  course,
  overview,
  intro,
  children,
}: CourseDetailsProps) {
  return (
    <section className={styles.course}>
      <div className={`container ${styles.inner}`}>
        {/* Each part is its own reveal group (data-reveal-root), animated the
            same way as sections elsewhere on the site. */}
        {/* The white panel zooms in as a frame first, then its two cards. */}
        <div data-reveal-root>
          <div className={styles.intro} data-reveal-zoom-out>
            <div className={styles.card} data-reveal-block>
              <div className={styles.cardHead}>
                <CardIcon>
                  <circle cx="7.5" cy="15.5" r="5.5" />
                  <path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3" />
                </CardIcon>
                <h3 className={styles.cardTitle}>{overview.title}</h3>
              </div>
              <p className={styles.cardText}>{overview.text}</p>
            </div>

            <div id="book" className={`${styles.card} ${styles.cardAlt}`} data-reveal-block>
              <div className={styles.cardHead}>
                <CardIcon>
                  <path d="M17 19H7c2-1.5 2.5-3.5 2.5-6V9a3.5 3.5 0 0 1 6.3-2.1M7 13h7" />
                </CardIcon>
                {course.price === null ? (
                  // No price yet: the length leads, with "Price on request".
                  <h3 className={styles.priceHead}>
                    <span className={`${styles.cardTitle} ${styles.priceTitle}`}>
                      {course.duration}
                    </span>
                    <span className={styles.priceDuration}>{coursePrice(course)}</span>
                  </h3>
                ) : (
                  <h3 className={styles.priceHead}>
                    <span className={`${styles.cardTitle} ${styles.priceTitle}`}>
                      {coursePrice(course)}
                    </span>
                    <span className={styles.priceDuration}>{course.duration}</span>
                  </h3>
                )}
                {course.comingSoon ? (
                  <span className={styles.soon}>Coming soon</span>
                ) : (
                  <a
                    href={courseBuyUrl(course)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.cart}
                    aria-label={
                      course.price === null
                        ? `Enquire about the ${course.title} course`
                        : `Buy now – ${coursePrice(course)}`
                    }
                  >
                    <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">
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
                )}
              </div>
              <div className={styles.priceBody}>
                <p className={styles.cardText}>{intro}</p>
              </div>
            </div>
          </div>
          <SectionReveal mode="load" />
        </div>

        {children}
      </div>
    </section>
  );
}

/* Building blocks for a course's write-up, so every course page matches. */

export function CourseBlock({
  title,
  intro,
  centered = false,
  early = false,
  children,
}: {
  title?: string;
  /** line under the heading */
  intro?: React.ReactNode;
  /** centre the heading and intro text above full-width content */
  centered?: boolean;
  /**
   * The section sits just under the opening panel: wait for a short scroll
   * before revealing (as the homepage does under its hero), so the panel
   * plays first. Its cards follow the heading and intro in, one by one.
   */
  early?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div
      className={`${styles.block} ${centered ? styles.centered : ""}`}
      data-reveal-root
      {...(early
        ? { "data-reveal-early": "", "data-reveal-blocks-after-head": "" }
        : {})}
    >
      {title && (
        <h2 className={styles.title} data-reveal-heading>
          {title}
        </h2>
      )}
      {intro && <p data-reveal-sub>{intro}</p>}
      {children}
      <SectionReveal />
    </div>
  );
}

/**
 * A photo in the course write-up. Without `src` it renders a labelled
 * placeholder, so the page shows where a photo is still needed and what of.
 */
export function CourseImage({
  src,
  alt,
  label,
  ratio = "16 / 9",
  position,
}: {
  src?: string;
  alt?: string;
  /** what the photo should show; used on the placeholder */
  label: string;
  ratio?: string;
  /** CSS object-position, to shift the crop (e.g. "70% center") */
  position?: string;
}) {
  return (
    <figure className={styles.figure} style={{ aspectRatio: ratio }}>
      {src ? (
        <img
          src={src}
          alt={alt ?? label}
          loading="lazy"
          style={position ? { objectPosition: position } : undefined}
        />
      ) : (
        <div className={styles.placeholder} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="28" height="28" focusable="false">
            <path
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 7h3l2-3h6l2 3h3a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm8 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
            />
          </svg>
          <span>Photo to come: {label}</span>
        </div>
      )}
    </figure>
  );
}

export function CourseTopics({
  items,
}: {
  items: {
    title: string;
    desc?: string;
    /** bullet list under the title */
    points?: string[];
    image?: string;
    photo: string;
    /** shift the photo's crop, e.g. "70% center" */
    position?: string;
  }[];
}) {
  return (
    <ul className={styles.topics}>
      {items.map((t) => (
        <li key={t.title} className={styles.topic} data-reveal-block>
          <CourseImage
            src={t.image}
            alt={t.photo}
            label={t.photo}
            ratio="4 / 3"
            position={t.position}
          />
          <div className={styles.topicText}>
            <h3 className={styles.topicTitle}>{t.title}</h3>
            {t.desc && <p>{t.desc}</p>}
            {t.points && <TopicPoints points={t.points} />}
          </div>
        </li>
      ))}
    </ul>
  );
}

/**
 * "Why book with us?": blue panel with the heading and proof stats on the
 * left, the pitch and an enquiry button on the right.
 */
export function CourseWhy({
  title,
  text,
  stats,
  cta,
}: {
  title: string;
  text: React.ReactNode;
  stats: { value: string; label: string }[];
  cta: { label: string; href: string };
}) {
  return (
    <div className={styles.why} data-reveal-root>
      <div className={styles.whyLeft}>
        <h2 className={`${styles.title} ${styles.whyTitle}`} data-reveal-heading>
          {title}
        </h2>
        <ul className={styles.stats}>
          {stats.map((st) => (
            <li key={st.label} className={styles.stat} data-reveal-block>
              <span className={styles.statValue}>{st.value}</span>
              <span className={styles.statLabel}>{st.label}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className={styles.whyRight}>
        <p className={styles.whyText} data-reveal-sub>
          {text}
        </p>
        <a
          href={cta.href}
          target="_blank"
          rel="noopener noreferrer"
          className={`btn btn-light ${styles.whyButton}`}
        >
          {cta.label}
        </a>
      </div>
      <SectionReveal />
    </div>
  );
}

type FitPoint = {
  icon: "question" | "pound" | "calendar" | "check";
  tone: "light" | "blue" | "silver";
  title: string;
  desc?: string;
};

const FIT_ICONS: Record<FitPoint["icon"], string> = {
  question:
    "M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  pound: "M17 19H7c2-1.5 2.5-3.5 2.5-6V9a3.5 3.5 0 0 1 6.3-2.1M7 13h7",
  calendar: "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z",
  check: "M20 6 9 17l-5-5",
};

/**
 * "Is this course right for you?": heading and an enquiry card on the left,
 * the reasons as icon cards on the right.
 */
export function CourseFit({
  heading,
  points,
  cta,
}: {
  heading: string;
  points: FitPoint[];
  cta: { title: string; text: string; label: string; href: string };
}) {
  return (
    <div className={styles.fit} data-reveal-root>
      <div className={styles.fitIntro}>
        <h2 className={styles.fitHeading} data-reveal-heading>
          {heading}
        </h2>
        <div className={styles.fitCta} data-reveal-block>
          <p className={styles.fitCtaTitle}>{cta.title}</p>
          <p className={styles.fitCtaText}>{cta.text}</p>
          <a
            href={cta.href}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.fitCtaButton}
          >
            {cta.label}
          </a>
        </div>
      </div>
      <ul className={styles.fitList}>
        {points.map((p) => (
          <li key={p.title} className={styles.fitCard} data-reveal-block>
            <span className={`${styles.fitIcon} ${styles[p.tone]}`} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22" focusable="false">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={FIT_ICONS[p.icon]}
                />
              </svg>
            </span>
            <h3 className={styles.fitTitle}>{p.title}</h3>
            {p.desc && <p className={styles.fitDesc}>{p.desc}</p>}
          </li>
        ))}
      </ul>
      <SectionReveal />
    </div>
  );
}
