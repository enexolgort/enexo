import { useEffect } from "react";
import { SITE_CONFIG } from "../utils/rss";

interface MetaOptions {
  title?: string;
  description?: string;
  /** slug of the post, used to resolve /og/<slug>.png */
  ogSlug?: string;
  /** full absolute og:url */
  url?: string;
  type?: "website" | "article";
}

function setMeta(property: string, content: string) {
  // Try og: / twitter: attributes first, then name=""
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

export function useMeta({ title, description, ogSlug, url, type = "website" }: MetaOptions) {
  const { siteUrl, title: siteTitle, description: siteDesc } = SITE_CONFIG;

  useEffect(() => {
    const fullTitle = title ? `${title} — ${siteTitle}` : siteTitle;
    const desc      = description ?? siteDesc;
    const ogImage   = ogSlug
      ? `${siteUrl}/og/${ogSlug}.svg`
      : `${siteUrl}/og/home.svg`;
    const canonical = url ?? siteUrl;

    // Document title
    document.title = fullTitle;

    // Standard meta
    setMeta("description", desc);

    // Open Graph
    setMeta("og:title",       fullTitle);
    setMeta("og:description", desc);
    setMeta("og:image",       ogImage);
    setMeta("og:image:width",  "1200");
    setMeta("og:image:height", "630");
    setMeta("og:url",         canonical);
    setMeta("og:type",        type);
    setMeta("og:site_name",   siteTitle);

    // Twitter / X cards
    setMeta("twitter:card",        "summary_large_image");
    setMeta("twitter:title",       fullTitle);
    setMeta("twitter:description", desc);
    setMeta("twitter:image",       ogImage);
  }, [title, description, ogSlug, url, type, siteUrl, siteTitle, siteDesc]);
}