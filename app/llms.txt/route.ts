import pagesData from "@/lib/clone/pages.json";
import {
  EMAIL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  absoluteUrl,
  decodeHtmlEntities,
  shortTitle,
} from "@/lib/seo";

type LlmsPage = { title: string; description?: string };

const PAGES = pagesData as Record<string, LlmsPage>;

const EXTRA_PAGES: Record<string, LlmsPage> = {
  "/parent-enquiry": {
    title: "Request a Home Tutor in Bangalore | Parent Enquiry",
    description:
      "Share your child's class, board, subjects and locality to get up to three tutor profiles and a free demo class.",
  },
  "/crash-course": {
    title: "Crash Course 2026 for Class 10, Class 12, Karnataka State Board & KCET",
    description:
      "Focused crash courses in Bangalore for Class 10, Class 12, Karnataka State Board (SSLC / PUC) and KCET, at home or online.",
  },
  "/terms-conditions": {
    title: "Parent Service and Onboarding Fee | Bangalore Tuition Hub",
    description:
      "What the parent service and onboarding fee covers, what you pay, and when.",
  },
  "/testimonials": {
    title: "Testimonials | Bangalore Tuition Hub",
    description: "Feedback from parents and students who have used Bangalore Tuition Hub.",
  },
};

const ALL_PAGES: Record<string, LlmsPage> = { ...PAGES, ...EXTRA_PAGES };

function clip(text: string, max = 170): string {
  const clean = decodeHtmlEntities(text).replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trimEnd()}…` : clean;
}

function line(route: string, label?: string): string {
  const page = ALL_PAGES[route];
  const title = label || (page ? shortTitle(page.title) : route);
  const description = page?.description ? `: ${clip(page.description)}` : "";
  return `- [${title}](${absoluteUrl(route)})${description}`;
}

function section(title: string, routes: string[]): string {
  const links = routes.filter((route) => ALL_PAGES[route]);
  if (!links.length) return "";
  return `## ${title}\n\n${links.map((route) => line(route)).join("\n")}`;
}

export function GET() {
  const allRoutes = Object.keys(PAGES);

  const core = [
    "/",
    "/home-tuition-bangalore",
    "/online-tuition-bangalore",
    "/tuition-services",
    "/find-a-tutor",
    "/parent-enquiry",
    "/plans-and-fees",
    "/how-it-works",
    "/why-choose-us",
    "/parent-faqs",
    "/areas-we-serve",
    "/about-us",
    "/our-approach",
    "/contact-details",
  ];

  const subjectRoutes = allRoutes.filter((route) =>
    /^\/(maths|physics|chemistry|biology|science|social-science|english|hindi|kannada|accounts|economics|business-studies)-.*tuition-bangalore$/.test(
      route
    )
  );

  const classAndBoard = [
    "/class-10-tuition-bangalore",
    "/class-12-tuition-bangalore",
    "/cbse-tuition-bangalore",
    "/icse-tuition-bangalore",
    "/igcse-tuition-bangalore",
    "/ib-tuition-bangalore",
    "/karnataka-state-board-tuition-bangalore",
    "/nios-tuition-bangalore",
    "/boards",
    "/crash-course",
    "/exam-preparation",
    "/study-tips",
  ];

  const areaRoutes = allRoutes.filter(
    (route) => route.startsWith("/home-tuition-") && route !== "/home-tuition-bangalore"
  );

  const tutorRoutes = [
    "/become-a-tutor",
    "/tutor-benefits",
    "/tutor-faqs",
  ];

  const blogRoutes = allRoutes.filter((route) => route.startsWith("/blogs/"));

  const legalRoutes = ["/terms-conditions", "/privacy-policy", "/disclaimer"];

  const header = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "Key facts:",
    `- Location: Bengaluru (Bangalore), Karnataka, India`,
    "- Service: one-to-one home tuition and live online tuition for Classes 1 to 12 and degree courses",
    "- Boards: CBSE, ICSE / ISC, IGCSE, IB, Karnataka State Board (SSLC, 1st PUC, 2nd PUC), NIOS",
    "- Subjects: Maths, Physics, Chemistry, Biology, Science, Social Science, English, Hindi, Kannada, Accountancy, Economics, Business Studies",
    "- Format: a background-verified tutor teaches at the student's home or online, 3 or 5 days a week, 1 to 2 hours per class",
    "- Pricing: monthly plans based on class, board and number of classes; see the plans and fees page",
    "- Demo class: the first demo class is free",
    `- Phone / WhatsApp: +91 75258 64470 / +91 62011 67558`,
    `- Email: ${EMAIL}`,
    `- Website: ${SITE_URL}`,
  ].join("\n");

  const sections = [
    header,
    section("Core pages", core),
    section("Subjects", subjectRoutes),
    section("Classes and boards", classAndBoard),
    section("Areas served in Bangalore", areaRoutes),
    section("For tutors", tutorRoutes),
    section("Educational blogs", ["/blogs", ...blogRoutes]),
    section("Legal", legalRoutes),
  ];

  const body = `${sections.filter(Boolean).join("\n\n")}\n`;
  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
