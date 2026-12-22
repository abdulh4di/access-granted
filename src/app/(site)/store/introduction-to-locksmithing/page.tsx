import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, courseJsonLd } from "@/lib/schema";
import { getGoogleReviews } from "@/lib/reviews";
import { OG_IMAGE } from "@/lib/site";
import { courseBuyUrl, courseEnquireUrl, coursePath, getCourse } from "@/lib/courses";
import Navbar from "@/components/Navbar";
import ServiceHero from "@/components/ServiceHero";
import CourseDetails, {
  CourseBlock,
  CourseWhy,
  CourseFit,
  CourseTopics,
} from "@/components/CourseDetails";
import Footer from "@/components/Footer";
import FloatingBuy from "@/components/FloatingBuy";

const COURSE = getCourse("introduction-to-locksmithing");
const PATH = coursePath(COURSE);
const DESCRIPTION =
  "A one-day auto locksmith tester course in the North East for beginners: vehicle security, lock picking and non-destructive entry. £499 for one full day.";

export const metadata: Metadata = {
  title: "Introduction to Locksmithing Course | Access Granted",
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    type: "website",
    url: PATH,
    siteName: "Access Granted Northeast",
    images: [OG_IMAGE],
    title: "Introduction to Locksmithing: One-Day Tester Course",
    description: DESCRIPTION,
  },
};

const TOPICS = [
  {
    title: "Modern Vehicle Security",
    image: "/assets/images/course-vehicle-security.webp",
    position: "75% center",
    photo: "A flip car key beside an opened immobiliser module and transponder chip",
    desc: "An introduction to the different security systems found in today’s vehicles, including Ford, BMW and Mercedes-Benz.",
  },
  {
    title: "Lock Picking",
    image: "/assets/images/course-lock-picking.webp",
    photo: "Vehicle lock cylinders on a practice board with a set of lock picks",
    desc: "An introduction to traditional vehicle lock mechanisms and professional lock-picking techniques.",
  },
  {
    title: "Non-Destructive Vehicle Entry",
    image: "/assets/images/course-non-destructive-entry.webp",
    photo: "A wedge and long-reach tool opening a car door without damage",
    desc: "Learn about professional vehicle entry methods, including the principles behind reach-and-breach techniques.",
  },
  {
    title: "Safe Vehicle Entry",
    image: "/assets/images/course-safe-vehicle-entry.webp",
    photo: "An air wedge gently opening the gap of a car door",
    desc: "Understand how professional locksmiths approach vehicle lockouts while minimising the risk of damage.",
  },
  {
    title: "Industry Knowledge",
    image: "/assets/images/course-industry-knowledge.webp",
    photo: "A locksmith van with its back doors open, showing racked keys and tools",
    desc: "Gain an insight into the day-to-day work of an auto locksmith, the types of jobs you may encounter and the skills required to work in this industry.",
  },
  {
    title: "Tools and Equipment",
    image: "/assets/images/course-tools-equipment.webp",
    photo: "A key-cutting machine, key programmer, lock picks and car keys laid out",
    desc: "Get introduced to the specialist tools and equipment used by working auto locksmiths and understand what is involved in setting yourself up.",
  },
];

// "Is this course right for you?", from the client's copy.
const FIT = [
  {
    icon: "question" as const,
    tone: "light" as const,
    title: "Curious, but not ready to commit",
    desc: "Absolutely, if you’re curious about locksmithing but aren’t ready to make a major financial commitment.",
  },
  {
    icon: "pound" as const,
    tone: "light" as const,
    title: "No thousands spent upfront",
    desc: "Investing thousands of pounds in programming equipment, specialist tools and vehicle key technology is a big decision, particularly if you’ve never worked in the industry before.",
  },
  {
    icon: "calendar" as const,
    tone: "light" as const,
    title: "One day to find out",
    desc: "Spend a day getting familiar with the trade, learning the fundamentals and discovering whether auto locksmithing is something you would genuinely like to pursue as a career.",
  },
];

export default async function IntroductionToLocksmithingPage() {
  // Live from the Google Business Profile (cached), with the saved snapshot
  // as a fallback, so the stats match the reviews page.
  const reviews = await getGoogleReviews(1);
  const rating = (reviews.rating ?? 5).toFixed(1);
  const total = reviews.total ?? 225;

  return (
    <>
      <span id="top" />
      <JsonLd
        data={[
          courseJsonLd(COURSE, "Introduction to Locksmithing: One-Day Tester Course", DESCRIPTION),
          breadcrumbJsonLd(PATH, COURSE.title),
        ]}
      />
      <Navbar />
      <header>
        <ServiceHero
          headingOnly
          title="Introduction to Locksmithing"
        />
      </header>
      <main id="main">
        <CourseDetails
          course={COURSE}
          overview={{
            title: "Course Overview",
            text: "This course has been specifically designed for beginners who are interested in entering the auto locksmith industry and want to gain practical knowledge, experience and a better understanding of what the job involves.",
          }}
          intro="Not sure auto locksmithing is the right career for you? This one-day tester course gives you a genuine insight into the industry before you commit thousands of pounds to specialist equipment and advanced training."
        >
          <CourseBlock
            title="What Will You Learn?"
            centered
            early
            intro="During your one-day introduction, you’ll be introduced to a range of modern vehicle security systems and the techniques used within the auto locksmith industry. The course will cover:"
          >
            <CourseTopics items={TOPICS} />
          </CourseBlock>

          <CourseFit
            heading="Is It Right for You?"
            points={FIT}
            cta={{
              title: "Try the trade before you commit",
              text: "One day. Real industry insight. A better understanding of your future career.",
              label: "Enquire About Availability",
              href: courseEnquireUrl(COURSE),
            }}
          />

          <CourseWhy
            title="Why Book With Us?"
            text="An honest introduction to the auto locksmith industry, so you understand what’s involved before taking the next step. Whether you’re considering a career change, starting your own business or learning a new trade, it’s a valuable starting point."
            stats={[
              { value: `${rating}★`, label: "Google rating" },
              { value: `${total}`, label: "Google reviews" },
              { value: "200+", label: "Jobs completed" },
            ]}
            cta={{
              label: "Buy Course Now",
              href: courseBuyUrl(COURSE),
            }}
          />
        </CourseDetails>
      </main>
      <Footer />
      <FloatingBuy course={COURSE} />
    </>
  );
}
