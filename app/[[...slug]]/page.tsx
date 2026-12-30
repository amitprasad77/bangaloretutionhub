import type { Metadata } from "next";
import { notFound } from "next/navigation";
import pagesData from "@/lib/clone/pages.json";
import Header from "@/components/clone/Header";
import Footer from "@/components/clone/Footer";
import CloneEnhancer from "@/components/clone/CloneEnhancer";
import Homepage from "@/components/home/Homepage";

type ClonePage = {
  title: string;
  description?: string;
  bare?: boolean;
  wrapperClass?: string;
  mainHtml?: string;
  extraHtml?: string;
  html?: string;
  hasHeader?: boolean;
};

const PAGES = pagesData as Record<string, ClonePage>;

type Params = { slug?: string[] };

function routeFromParams(params: Params) {
  return "/" + (params.slug ?? []).join("/");
}

export function generateStaticParams(): Params[] {
  return Object.keys(PAGES)
    .filter((r) => r !== "/")
    .map((r) => ({ slug: r.slice(1).split("/") }));
}

export function generateMetadata({ params }: { params: Params }): Metadata {
  const route = routeFromParams(params);
  const page = PAGES[route];
  if (!page) return {};
  return {
    title: page.title,
    description: page.description,
    alternates: { canonical: `/${route === "/" ? "" : route.slice(1)}` },
    openGraph: {
      title: page.title,
      description: page.description,
      siteName: "Bangalore Tuition Hub",
      locale: "en_IN",
      type: "website",
    },
  };
}

export default function ClonePage({ params }: { params: Params }) {
  const route = routeFromParams(params);
  const page = PAGES[route];
  if (!page) notFound();

  if (route === "/") {
    return (
      <div className="min-h-screen">
        <Header />
        <Homepage />
        <Footer />
      </div>
    );
  }

  if (page.bare) {
    return (
      <div
        className={page.wrapperClass}
        dangerouslySetInnerHTML={{ __html: page.html ?? "" }}
      />
    );
  }

  return (
    <div className={page.wrapperClass}>
      <Header />
      <div dangerouslySetInnerHTML={{ __html: page.mainHtml ?? "" }} />
      {page.extraHtml && <div dangerouslySetInnerHTML={{ __html: page.extraHtml }} />}
      <Footer />
      <CloneEnhancer route={route} />
    </div>
  );
}
