import { useEffect } from "react";
import { SITE } from "../site.config";
import { useLocation } from "react-router-dom";

interface MetaOptions {
  title?: string;
  description?: string;
  ogSlug?: string;
  type?: "website" | "article";
  publishedAt?: string; // ISO date string for article:published_time
  author?: string;
}

function setMeta(property: string, content: string) {
  let el =
    document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`) ??
    document.querySelector<HTMLMetaElement>(`meta[name="${property}"]`);

  if (!el) {
    el = document.createElement("meta");
    if (property.startsWith("og:") || property.startsWith("article:")) {
      el.setAttribute("property", property);
    } else {
      el.setAttribute("name", property);
    }
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function removeMeta(property: string) {
  const el =
    document.querySelector<HTMLMetaElement>(`meta[property="${property}"]`) ??
    document.querySelector<HTMLMetaElement>(`meta[name="${property}"]`);
  el?.remove();
}

export function useMeta({
  title,
  description,
  ogSlug,
  type = "website",
  publishedAt,
  author,
}: MetaOptions) {
  const { pathname } = useLocation();

  useEffect(() => {
    const fullTitle  = title ? `${title} — ${SITE.title}` : SITE.title;
    const desc       = description ?? SITE.description;
    const ogImage    = ogSlug ? `${SITE.url}/og/${ogSlug}.svg` : `${SITE.url}/og/home.svg`;
    const canonical  = `${SITE.url}${pathname}`;
    const postAuthor = author ?? SITE.author;

    document.title = fullTitle;

    // Standard
    setMeta("description",        desc);
    setMeta("author",             postAuthor);
    setMeta("canonical",          canonical);

    // Open Graph
    setMeta("og:title",           fullTitle);
    setMeta("og:description",     desc);
    setMeta("og:image",           ogImage);
    setMeta("og:image:width",     "1200");
    setMeta("og:image:height",    "630");
    setMeta("og:url",             canonical);
    setMeta("og:type",            type);
    setMeta("og:site_name",       SITE.title);

    // Article-specific
    if (type === "article" && publishedAt) {
      setMeta("article:published_time", publishedAt);
      setMeta("article:author",         postAuthor);
    } else {
      removeMeta("article:published_time");
      removeMeta("article:author");
    }

    // Twitter / X
    setMeta("twitter:card",        "summary_large_image");
    setMeta("twitter:title",       fullTitle);
    setMeta("twitter:description", desc);
    setMeta("twitter:image",       ogImage);
    const twitterHandle = SITE.socials.twitter as string;
    if (twitterHandle) {
      setMeta("twitter:site", twitterHandle.replace("https://twitter.com/", "@"));
    }
  }, [title, description, ogSlug, type, publishedAt, author, pathname]);
}