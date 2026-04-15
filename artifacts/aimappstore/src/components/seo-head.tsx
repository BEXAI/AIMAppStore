import { useEffect } from "react";

const BASE_URL = "https://aimappstore.com";
const DEFAULT_OG_IMAGE = `${BASE_URL}/opengraph.jpg`;

interface SeoHeadProps {
  title: string;
  description: string;
  path: string;
  type?: string;
  ogImage?: string;
  keywords?: string[];
  publishedTime?: string;
  modifiedTime?: string;
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export function SeoHead({ title, description, path, type = "website", ogImage, keywords, publishedTime, modifiedTime, jsonLd }: SeoHeadProps) {
  const fullTitle = title.includes("AIMAPPSTORE") ? title : `${title} | AIMAPPSTORE`;
  const canonicalUrl = `${BASE_URL}${path}`;
  const imageUrl = ogImage || DEFAULT_OG_IMAGE;

  useEffect(() => {
    document.title = fullTitle;

    const setMeta = (attr: string, key: string, content: string) => {
      let el = document.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute(attr, key);
        document.head.appendChild(el);
      }
      el.setAttribute("content", content);
    };

    const removeMeta = (attr: string, key: string) => {
      const el = document.querySelector(`meta[${attr}="${key}"]`);
      if (el) el.remove();
    };

    setMeta("name", "description", description);
    setMeta("property", "og:title", fullTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:type", type);
    setMeta("property", "og:image", imageUrl);
    setMeta("property", "og:site_name", "AIMAPPSTORE");
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", fullTitle);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", imageUrl);

    if (keywords && keywords.length > 0) {
      setMeta("name", "keywords", keywords.join(", "));
    } else {
      removeMeta("name", "keywords");
    }

    if (type === "article" && publishedTime) {
      setMeta("property", "article:published_time", publishedTime);
    } else {
      removeMeta("property", "article:published_time");
    }

    if (type === "article" && modifiedTime) {
      setMeta("property", "article:modified_time", modifiedTime);
    } else {
      removeMeta("property", "article:modified_time");
    }

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.setAttribute("rel", "canonical");
      document.head.appendChild(canonical);
    }
    canonical.setAttribute("href", canonicalUrl);

    return () => {
      document.title = "AIMAPPSTORE — Discover AI Agents, Bots & Tools";
    };
  }, [fullTitle, description, canonicalUrl, type, imageUrl, keywords, publishedTime, modifiedTime]);

  useEffect(() => {
    if (!jsonLd) return;

    const items = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
    const ids: string[] = [];

    items.forEach((ld, idx) => {
      const id = `seo-jsonld-${idx}`;
      ids.push(id);
      const existing = document.getElementById(id);
      if (existing) existing.remove();
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.id = id;
      script.textContent = JSON.stringify(ld);
      document.head.appendChild(script);
    });

    return () => {
      ids.forEach((id) => {
        const el = document.getElementById(id);
        if (el) el.remove();
      });
    };
  }, [jsonLd]);

  return null;
}

export function buildBreadcrumbs(items: Array<{ name: string; url: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: `${BASE_URL}${item.url}`,
    })),
  };
}

export function detectFaqFromContent(content: string): Array<{ question: string; answer: string }> | null {
  const lines = content.split("\n");
  const faqs: Array<{ question: string; answer: string }> = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    const headingMatch = line.match(/^#{1,4}\s+(.+\?)\s*$/);
    if (headingMatch) {
      const question = headingMatch[1];
      const answerLines: string[] = [];
      for (let j = i + 1; j < lines.length; j++) {
        if (/^#{1,4}\s+/.test(lines[j].trim())) break;
        if (lines[j].trim()) answerLines.push(lines[j].trim());
      }
      if (answerLines.length > 0) {
        faqs.push({ question, answer: answerLines.join(" ") });
      }
    }
  }

  return faqs.length > 0 ? faqs : null;
}
