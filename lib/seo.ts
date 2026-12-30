import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://bangaloretutionhub.vercel.app"
).replace(/\/+$/, "");

export const SITE_NAME = "Bangalore Tuition Hub";
export const SITE_SLOGAN = "Beyond Tuition";
export const SITE_DESCRIPTION =
  "Experienced home tutors in Bangalore for Classes 1–12 and degree courses across CBSE, ICSE, IGCSE, IB and State Board. One-to-one, at home or online.";
export const PHONE_PRIMARY = "+91-75258-64470";
export const PHONE_SECONDARY = "+91-62011-67558";
export const EMAIL = "bangaloretuitionhub@gmail.com";
export const LOGO_URL = `${SITE_URL}/logo.png`;
export const OG_IMAGE_URL = `${SITE_URL}/og-image.png`;

const OG_IMAGE = {
  url: OG_IMAGE_URL,
  width: 1200,
  height: 630,
  alt: "Bangalore Tuition Hub — one-to-one home and online tuition in Bangalore",
};

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  quot: '"',
  apos: "'",
  lt: "<",
  gt: ">",
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  ndash: "–",
  mdash: "—",
  hellip: "…",
};

export function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (match, entity: string) => {
    if (entity[0] === "#") {
      const code =
        entity[1].toLowerCase() === "x"
          ? parseInt(entity.slice(2), 16)
          : parseInt(entity.slice(1), 10);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : match;
    }
    return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
  });
}

export function stripHtml(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_URL}${clean === "/" ? "/" : clean}`;
}

export function withBrand(title: string): string {
  const clean = decodeHtmlEntities(title).trim();
  return clean.includes(SITE_NAME) ? clean : `${clean} | ${SITE_NAME}`;
}

export function shortTitle(title: string): string {
  return decodeHtmlEntities(title)
    .replace(new RegExp(`\\s*\\|\\s*${SITE_NAME}\\s*$`, "i"), "")
    .trim();
}

const MONTHS: Record<string, string> = {
  january: "01",
  february: "02",
  march: "03",
  april: "04",
  may: "05",
  june: "06",
  july: "07",
  august: "08",
  september: "09",
  october: "10",
  november: "11",
  december: "12",
};

export function parseBlogDate(html?: string): string | undefined {
  if (!html) return undefined;
  const match = html.match(/([0-9]{1,2})\s+([A-Za-z]+)\s+([0-9]{4})/);
  if (!match) return undefined;
  const month = MONTHS[match[2].toLowerCase()];
  if (!month) return undefined;
  return `${match[3]}-${month}-${match[1].padStart(2, "0")}`;
}

export function buildPageMetadata({
  title,
  description,
  path,
  type = "website",
  publishedTime,
  noIndex = false,
}: {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  publishedTime?: string;
  noIndex?: boolean;
}): Metadata {
  const cleanTitle = decodeHtmlEntities(title).trim();
  const cleanDescription = decodeHtmlEntities(description).trim();
  const canonical = path === "/" ? "/" : `/${path.replace(/^\/+|\/+$/g, "")}`;
  const url = absoluteUrl(canonical);

  const openGraph: Metadata["openGraph"] =
    type === "article"
      ? {
          title: cleanTitle,
          description: cleanDescription,
          url,
          siteName: SITE_NAME,
          locale: "en_IN",
          type: "article",
          publishedTime,
          authors: [SITE_NAME],
          images: [OG_IMAGE],
        }
      : {
          title: cleanTitle,
          description: cleanDescription,
          url,
          siteName: SITE_NAME,
          locale: "en_IN",
          type: "website",
          images: [OG_IMAGE],
        };

  return {
    title: cleanTitle,
    description: cleanDescription,
    alternates: { canonical },
    openGraph,
    twitter: {
      card: "summary_large_image",
      title: cleanTitle,
      description: cleanDescription,
      images: [OG_IMAGE_URL],
    },
    ...(noIndex ? { robots: { index: false, follow: false } } : {}),
  };
}

type JsonLd = Record<string, unknown>;

export function organizationJsonLd(): JsonLd {
  return {
    "@type": ["EducationalOrganization", "LocalBusiness"],
    "@id": `${SITE_URL}/#organization`,
    name: SITE_NAME,
    slogan: SITE_SLOGAN,
    url: SITE_URL,
    logo: { "@type": "ImageObject", url: LOGO_URL, width: 512, height: 512 },
    image: OG_IMAGE_URL,
    description: SITE_DESCRIPTION,
    email: EMAIL,
    telephone: PHONE_PRIMARY,
    priceRange: "₹₹",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
    areaServed: {
      "@type": "City",
      name: "Bengaluru",
      containedInPlace: { "@type": "State", name: "Karnataka" },
    },
    contactPoint: [
      {
        "@type": "ContactPoint",
        telephone: PHONE_PRIMARY,
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi", "Kannada"],
      },
      {
        "@type": "ContactPoint",
        telephone: PHONE_SECONDARY,
        contactType: "customer service",
        areaServed: "IN",
        availableLanguage: ["English", "Hindi"],
      },
    ],
    knowsAbout: [
      "Home tuition",
      "Online tuition",
      "Home tutor",
      "CBSE tuition",
      "ICSE tuition",
      "IGCSE tuition",
      "IB tuition",
      "Karnataka State Board SSLC and PUC tuition",
      "NIOS tuition",
      "Class 10 tuition",
      "Class 12 tuition",
      "Maths tuition",
      "Physics tuition",
      "Chemistry tuition",
      "Biology tuition",
      "Accountancy tuition",
      "Economics tuition",
      "Business Studies tuition",
      "English tuition",
      "Hindi tuition",
      "Kannada tuition",
      "Science tuition",
      "Social Science tuition",
    ],
  };
}

export function websiteJsonLd(): JsonLd {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    description: SITE_DESCRIPTION,
    inLanguage: "en-IN",
    publisher: { "@id": `${SITE_URL}/#organization` },
  };
}

export function globalJsonLd(): JsonLd {
  return {
    "@context": "https://schema.org",
    "@graph": [organizationJsonLd(), websiteJsonLd()],
  };
}

type ClonePageData = {
  title: string;
  description?: string;
  mainHtml?: string;
  html?: string;
};

const NON_SERVICE_ROUTES = new Set([
  "/about-us",
  "/areas-we-serve",
  "/become-a-tutor",
  "/blogs",
  "/boards",
  "/contact-details",
  "/disclaimer",
  "/exam-preparation",
  "/find-a-tutor",
  "/general-enquiry",
  "/how-it-works",
  "/our-approach",
  "/parent-faqs",
  "/plans-and-fees",
  "/privacy-policy",
  "/study-tips",
  "/tutor-benefits",
  "/tutor-faqs",
  "/why-choose-us",
]);

function extractInlineFaqs(html: string): { q: string; a: string }[] {
  const faqs: { q: string; a: string }[] = [];
  const detailsRe = /<details[^>]*>([\s\S]*?)<\/details>/gi;
  let match: RegExpExecArray | null;
  while ((match = detailsRe.exec(html))) {
    const block = match[1];
    const question = block.match(/class="fc-q"[^>]*>([\s\S]*?)<\/span>/)?.[1];
    const sheet = block.match(/class="fc-sheet"[^>]*>([\s\S]*?)<\/div>/)?.[1];
    if (!question || !sheet) continue;
    const answerHtml = sheet
      .replace(/<p class="fc-sheet-q"[^>]*>[\s\S]*?<\/p>/i, "")
      .replace(/<span class="fc-stamp"[\s\S]*?<\/span>/i, "");
    const answer = stripHtml(answerHtml);
    if (answer.length > 20) faqs.push({ q: stripHtml(question), a: answer });
  }
  return faqs;
}

function extractCardFaqs(html: string): { q: string; a: string }[] {
  const faqs: { q: string; a: string }[] = [];
  const cardRe = /<li class="rv-card[\s\S]*?<\/li>/gi;
  let match: RegExpExecArray | null;
  while ((match = cardRe.exec(html))) {
    const block = match[0];
    const question = block.match(/<h3><button[^>]*>([\s\S]*?)<\/button><\/h3>/)?.[1];
    const answer = block.match(/<p class="rv-answer">([\s\S]*?)<\/p>/)?.[1];
    if (!question || !answer) continue;
    const q = stripHtml(question);
    const a = stripHtml(answer);
    if (q && a.length > 20) faqs.push({ q, a });
  }
  return faqs;
}

function breadcrumbJsonLd(route: string, name: string): JsonLd {
  const items: { name: string; item: string }[] = [
    { name: "Home", item: absoluteUrl("/") },
  ];
  if (route.startsWith("/blogs/")) {
    items.push({ name: "Educational Blogs", item: absoluteUrl("/blogs") });
  }
  if (route !== "/") {
    items.push({ name, item: absoluteUrl(route) });
  }
  return {
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(route)}#breadcrumb`,
    itemListElement: items.map((entry, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: entry.name,
      item: entry.item,
    })),
  };
}

export function clonePageJsonLd(
  route: string,
  page: ClonePageData,
  allRoutes?: Record<string, ClonePageData>
): JsonLd {
  const html = page.mainHtml || page.html || "";
  const title = shortTitle(page.title);
  const description = decodeHtmlEntities(page.description || "").trim();
  const url = absoluteUrl(route);
  const graph: JsonLd[] = [];

  graph.push({
    "@type": route === "/blogs" ? "CollectionPage" : "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: title,
    description,
    isPartOf: { "@id": `${SITE_URL}/#website` },
    about: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "en-IN",
  });

  if (route.startsWith("/blogs/")) {
    const published = parseBlogDate(html);
    const image = html.match(/<img[^>]+src="([^"]+)"/)?.[1];
    graph.push({
      "@type": "BlogPosting",
      "@id": `${url}#article`,
      headline: title,
      description,
      datePublished: published,
      dateModified: published,
      author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      publisher: {
        "@type": "Organization",
        name: SITE_NAME,
        logo: { "@type": "ImageObject", url: LOGO_URL },
      },
      image: [image ? absoluteUrl(image) : OG_IMAGE_URL],
      mainEntityOfPage: { "@id": `${url}#webpage` },
      isPartOf: { "@id": `${SITE_URL}/#website` },
      inLanguage: "en-IN",
    });
  } else if (route === "/blogs" && allRoutes) {
    const posts = Object.entries(allRoutes)
      .filter(([postRoute]) => postRoute.startsWith("/blogs/"))
      .map(([postRoute, post]) => ({
        "@type": "ListItem",
        url: absoluteUrl(postRoute),
        name: shortTitle(post.title),
        datePublished: parseBlogDate(post.mainHtml),
      }))
      .map(({ "@type": type, ...rest }, index) => ({
        "@type": type,
        position: index + 1,
        ...rest,
      }));
    graph.push({
      "@type": "ItemList",
      "@id": `${url}#blog-list`,
      name: "Educational blogs for parents and students",
      numberOfItems: posts.length,
      itemListElement: posts,
    });
  } else if (route === "/parent-faqs" || route === "/tutor-faqs") {
    const faqs =
      route === "/parent-faqs" ? extractInlineFaqs(html) : extractCardFaqs(html);
    if (faqs.length) {
      graph.push({
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: faqs.map((faq) => ({
          "@type": "Question",
          name: faq.q,
          acceptedAnswer: { "@type": "Answer", text: faq.a },
        })),
      });
    }
  } else if (route === "/areas-we-serve" && allRoutes) {
    const areas = Object.entries(allRoutes)
      .filter(
        ([areaRoute]) =>
          areaRoute.startsWith("/home-tuition-") &&
          areaRoute !== "/home-tuition-bangalore"
      )
      .map(([areaRoute, areaPage], index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(areaRoute),
        name: shortTitle(areaPage.title),
      }));
    if (areas.length) {
      graph.push({
        "@type": "ItemList",
        "@id": `${url}#area-list`,
        name: "Home tuition areas in Bangalore",
        numberOfItems: areas.length,
        itemListElement: areas,
      });
    }
  } else if (!NON_SERVICE_ROUTES.has(route)) {
    graph.push({
      "@type": "Service",
      "@id": `${url}#service`,
      name: title,
      description,
      serviceType: "Home and online tuition",
      provider: { "@id": `${SITE_URL}/#organization` },
      areaServed: {
        "@type": "City",
        name: "Bengaluru",
        containedInPlace: { "@type": "State", name: "Karnataka" },
      },
      url,
    });
  }

  if (route !== "/") {
    graph.push(breadcrumbJsonLd(route, title));
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
