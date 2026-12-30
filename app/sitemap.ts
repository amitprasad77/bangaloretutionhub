import type { MetadataRoute } from "next";
import pagesData from "@/lib/clone/pages.json";
import { SITE_URL, parseBlogDate } from "@/lib/seo";

type SitemapPage = {
  title: string;
  mainHtml?: string;
  html?: string;
};

type ChangeFrequency = NonNullable<
  MetadataRoute.Sitemap[number]["changeFrequency"]
>;

const PAGES = pagesData as Record<string, SitemapPage>;

const EXTRA_ROUTES = [
  "/crash-course",
  "/terms-conditions",
  "/testimonials",
  "/parent-enquiry",
];

function priorityFor(route: string): number {
  if (route === "/") return 1;
  if (route === "/crash-course") return 0.9;
  if (route === "/blogs") return 0.7;
  if (route.startsWith("/blogs/")) return 0.6;
  if (route.startsWith("/home-tuition-")) return 0.8;
  if (route.includes("tuition")) return 0.9;
  if (route === "/plans-and-fees" || route === "/find-a-tutor" || route === "/parent-enquiry") {
    return 0.8;
  }
  if (route === "/privacy-policy" || route === "/disclaimer" || route === "/terms-conditions") {
    return 0.2;
  }
  return 0.5;
}

function changeFrequencyFor(route: string): ChangeFrequency {
  if (route === "/") return "weekly";
  if (route.startsWith("/blogs/")) return "monthly";
  if (route === "/blogs" || route === "/crash-course") return "weekly";
  if (route === "/privacy-policy" || route === "/disclaimer" || route === "/terms-conditions") {
    return "yearly";
  }
  return "monthly";
}

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = Array.from(new Set([...Object.keys(PAGES), ...EXTRA_ROUTES]));
  const entries: MetadataRoute.Sitemap = routes.map((route) => {
    const page = PAGES[route];
    const published = route.startsWith("/blogs/")
      ? parseBlogDate(page?.mainHtml || page?.html)
      : undefined;
    const entry: MetadataRoute.Sitemap[number] = {
      url: `${SITE_URL}${route === "/" ? "/" : route}`,
      changeFrequency: changeFrequencyFor(route),
      priority: priorityFor(route),
    };
    if (published) entry.lastModified = new Date(`${published}T00:00:00.000Z`);
    return entry;
  });

  return entries.sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
}
