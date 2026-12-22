import type { Metadata } from "next";
import JsonLd from "@/components/JsonLd";
import { breadcrumbJsonLd } from "@/lib/schema";
import { OG_IMAGE } from "@/lib/site";
import Navbar from "@/components/Navbar";
import ServiceHero from "@/components/ServiceHero";
import StoreGrid from "@/components/StoreGrid";
import Footer from "@/components/Footer";

const DESCRIPTION =
  "Auto locksmith training courses from Access Granted Northeast, a working mobile locksmith in Newcastle & the North East. See the courses and book online.";

export const metadata: Metadata = {
  title: "Store: Locksmith Training Courses | Access Granted",
  description: DESCRIPTION,
  alternates: { canonical: "/store" },
  openGraph: {
    type: "website",
    url: "/store",
    siteName: "Access Granted Northeast",
    images: [OG_IMAGE],
    title: "Locksmith Training Courses",
    description: DESCRIPTION,
  },
};

export default function StorePage() {
  return (
    <>
      <span id="top" />
      <JsonLd data={breadcrumbJsonLd("/store", "Store")} />
      <Navbar />
      <header>
        <ServiceHero
          eyebrow="Store"
          title={
            <>
              Locksmith
              <br />
              Training Courses
            </>
          }
          description={
            <>
              Learn the trade from a working auto locksmith in Newcastle &amp;
              the North East. Pick a course to see what it covers and book your
              place.
            </>
          }
          showTrust={false}
        />
      </header>
      <main id="main">
        <StoreGrid />
      </main>
      <Footer />
    </>
  );
}
