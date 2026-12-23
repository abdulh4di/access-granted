import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd, courseJsonLd } from "@/lib/schema";
import { getGoogleReviews } from "@/lib/reviews";
import { OG_IMAGE } from "@/lib/site";
import { courseEnquireUrl, coursePath, getCourse } from "@/lib/courses";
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

const COURSE = getCourse("full-auto-locksmith-training");
const PATH = coursePath(COURSE);
const DESCRIPTION =
  "Coming soon: a four-day, hands-on auto locksmith course in the North East covering transponder keys, vehicle entry, key programming and running your own business, with a recognised qualification.";

export const metadata: Metadata = {
  title: "Full Auto Locksmith Training Course (Coming Soon) | Access Granted",
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    type: "website",
    url: PATH,
    siteName: "Access Granted Northeast",
    images: [OG_IMAGE],
    title: "Full Auto Locksmith Training Course: 4 Days, Coming Soon",
    description: DESCRIPTION,
  },
};

// The client's seven modules, with all-keys-lost and key programming merged
// into one card so the grid fills evenly (6). Photos reuse the course shots.
const MODULES = [
  {
    title: "Introduction to Auto Locksmithing",
    image: "/assets/images/course-intro-auto-locksmithing.webp",
    position: "center 40%",
    photo: "An instructor demonstrating lock picking on a practice board while a trainee watches",
    points: [
      "Understanding the auto locksmith industry and how it operates.",
      "Different types of vehicle keys and security systems.",
      "Introduction to modern vehicle technology.",
      "Understanding the day-to-day responsibilities of an auto locksmith.",
    ],
  },
  {
    title: "Transponder Key Knowledge",
    image: "/assets/images/course-vehicle-security.webp",
    position: "75% center",
    photo: "A flip car key beside an opened immobiliser module and transponder chip",
    points: [
      "Understanding transponder keys and how they work.",
      "Different types of vehicle key systems.",
      "Introduction to key identification and compatibility.",
      "Understanding immobilisers and vehicle security.",
    ],
  },
  {
    title: "Lock Picking & Vehicle Entry",
    image: "/assets/images/course-lock-picking.webp",
    photo: "Vehicle lock cylinders on a practice board with a set of lock picks",
    points: [
      "Introduction to professional lock-picking techniques.",
      "Understanding different vehicle lock mechanisms.",
      "Non-destructive vehicle entry methods.",
      "Safe and responsible vehicle access techniques.",
    ],
  },
  {
    title: "All Keys Lost & Key Programming",
    image: "/assets/images/course-tools-equipment.webp",
    photo: "A key-cutting machine, key programmer, lock picks and car keys laid out",
    points: [
      "Understanding all-keys-lost scenarios, when a customer has no working vehicle keys.",
      "The different methods used to generate and program replacement keys.",
      "Introduction to professional key programming equipment.",
      "How vehicle keys are programmed safely and responsibly.",
      "Getting familiar with diagnostic and programming tools.",
      "Which equipment is needed to get started.",
      "Different manufacturers and vehicle platforms.",
    ],
  },
  {
    title: "Practical Hands-On Training",
    image: "/assets/images/store-locksmithing-practice-bench.webp",
    photo: "A lock practice board with lock picks, car keys and a key-cutting machine on a workshop bench",
    points: [
      "Working with professional auto locksmith tools and programming equipment.",
      "Live demonstrations of real-world locksmithing scenarios.",
      "Programming keys yourself under guidance and supervision.",
      "Working through practical examples to build knowledge and confidence.",
      "How to approach common situations working auto locksmiths face.",
    ],
  },
  {
    title: "Starting & Running Your Own Locksmith Business",
    image: "/assets/images/course-industry-knowledge.webp",
    photo: "A locksmith van with its back doors open, showing racked keys and tools",
    points: [
      "How to get started in the auto locksmith industry.",
      "Equipment costs and initial investment.",
      "Where to source keys, tools and specialist equipment.",
      "Opening trade accounts with UK locksmith suppliers.",
      "Pricing, quotations and customer expectations.",
      "Managing enquiries, bookings and customer relationships.",
      "Marketing your business and building a professional reputation.",
      "Tips on growing a successful auto locksmith business.",
    ],
  },
];

// "Who is this course for?", from the client's list.
const FOR_WHO = [
  { icon: "check" as const, tone: "light" as const, title: "Complete beginners wanting to enter the auto locksmith industry" },
  { icon: "check" as const, tone: "light" as const, title: "People looking for a new career or change of direction" },
  { icon: "check" as const, tone: "light" as const, title: "Individuals wanting to become self-employed" },
  { icon: "check" as const, tone: "light" as const, title: "Anyone interested in starting their own auto locksmith business" },
  { icon: "check" as const, tone: "light" as const, title: "Those who want structured training before investing in professional equipment" },
];

export default async function FullAutoLocksmithTrainingPage() {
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
          courseJsonLd(COURSE, "Full Auto Locksmith Training Course: 4 Days", DESCRIPTION),
          breadcrumbJsonLd(PATH, COURSE.title),
        ]}
      />
      <Navbar />
      <header>
        <ServiceHero headingOnly badge="Coming soon" title="Full Auto Locksmith Training Course" />
      </header>
      <main id="main">
        <CourseDetails
          course={COURSE}
          overview={{
            title: "Course Overview",
            text: "Designed for people who are serious about entering the trade, developing practical skills and learning what it takes to build a successful auto locksmith business.",
          }}
          intro="Hands-on from the start: work with professional equipment, watch live demonstrations and program vehicle keys yourself under guidance and supervision."
        >
          <CourseBlock
            title="What Does the Course Include?"
            centered
            early
            intro="Over four days, we will cover a range of essential auto locksmith skills and business knowledge."
          >
            <CourseTopics items={MODULES} />
          </CourseBlock>

          <CourseBlock
            title={"Professional Recognition &\u00a0Qualification"}
            centered
            intro="On successful completion of the course, you will receive a recognised locksmithing qualification. It can help you establish yourself within the industry and apply for trade accounts with registered locksmith suppliers throughout the UK, subject to their individual account requirements."
          />

          <CourseFit
            heading="Who Is This Course For?"
            points={FOR_WHO}
            cta={{
              title: "Ready to start a new career?",
              text: "Leave with practical experience, a recognised qualification and a clearer direction for your next step.",
              label: "Register Interest",
              href: courseEnquireUrl(COURSE),
            }}
          />

          <CourseWhy
            title="Why Choose Our Four-Day Course?"
            text="Getting into auto locksmithing can feel overwhelming. We simplify it with professional guidance, live demonstrations, hands-on practice and business knowledge, so you avoid spending on equipment before you know what you need. Don’t just learn to cut and program keys: learn to build a business around it."
            stats={[
              { value: `${rating}★`, label: "Google rating" },
              { value: `${total}`, label: "Google reviews" },
              { value: "200+", label: "Jobs completed" },
            ]}
            cta={{
              label: "Register Interest",
              href: courseEnquireUrl(COURSE),
            }}
          />
        </CourseDetails>
      </main>
      <Footer />
      <FloatingBuy course={COURSE} />
    </>
  );
}
