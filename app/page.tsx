import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/home/Hero";
import Consultation from "@/components/home/Consultation";
import Pricing from "@/components/home/Pricing";
import HowItWorks from "@/components/home/HowItWorks";
import OurTutors from "@/components/home/OurTutors";
import Overview from "@/components/home/Overview";
import Benefits from "@/components/home/Benefits";
import Subjects from "@/components/home/Subjects";
import Boards from "@/components/home/Boards";
import Classes from "@/components/home/Classes";
import Locations from "@/components/home/Locations";
import ProcessFlow from "@/components/home/ProcessFlow";
import Testimonials from "@/components/home/Testimonials";
import FAQ from "@/components/home/FAQ";
import CtaBanner from "@/components/home/CtaBanner";
import { getAreas, getFaqs, getFeaturedReviews, getSubjects, getTutors } from "@/lib/content";

// Read fresh data from the database on every request.
export const dynamic = "force-dynamic";

export default async function Home() {
  const [subjects, areas, faqs, tutors, reviews] = await Promise.all([
    getSubjects(),
    getAreas(),
    getFaqs(),
    getTutors(),
    getFeaturedReviews(),
  ]);

  return (
    <main className="min-h-screen bg-white">
      <Header />
      <Hero />
      <Consultation />
      <Pricing />
      <HowItWorks />
      <OurTutors tutors={tutors} />
      <Overview />
      <Benefits />
      <Subjects subjects={subjects} />
      <Boards />
      <Classes />
      <Locations areas={areas} />
      <ProcessFlow />
      <Testimonials reviews={reviews} />
      <FAQ faqs={faqs} />
      <CtaBanner />
      <Footer />
    </main>
  );
}
