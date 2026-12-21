import { projects } from "@/lib/projects";
import { site } from "@/lib/site";

/** schema.org JSON-LD so search engines understand who runs the site and what it has built. */
export function StructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${site.url}/#organization`,
        name: site.name,
        legalName: site.legalName,
        url: `${site.url}/`,
        logo: `${site.url}/brand/logo-blue.svg`,
        description: site.description,
      },
      {
        "@type": "WebSite",
        "@id": `${site.url}/#website`,
        name: site.name,
        url: `${site.url}/`,
        inLanguage: "en-US",
        publisher: { "@id": `${site.url}/#organization` },
      },
      {
        "@type": "ItemList",
        name: "Selected work",
        itemListElement: projects.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: p.name,
          description: p.summary,
          url: p.links[0].href,
        })),
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      // Escape "<" so no string value can close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
