/**
 * BlogPostSchema Component
 * 
 * Generates JSON-LD structured data for blog posts following schema.org BlogPosting specification.
 * This helps search engines better understand blog content and enables rich snippets in search results.
 */

import { jsonLdHtml } from "@/app/utils/jsonLd";

interface BlogPostSchemaProps {
  /** Blog post title */
  title: string;
  /** Blog post URL slug */
  slug: string;
  /** Featured image URL */
  image: string;
  /** Publication date in ISO 8601 format (YYYY-MM-DD). Omitted when unknown. */
  datePublished?: string;
  /** Last modified date in ISO 8601 format. Only pass a real, content-edit date. */
  dateModified?: string;
  /** Author name (optional, defaults to RentPrompts organization) */
  author?: string;
  /** Root-relative path of the author's public profile, e.g. "/users/jane". */
  authorUrl?: string;
  /** Short description of the blog content */
  description?: string;
}

const BlogPostSchema: React.FC<BlogPostSchemaProps> = ({
  title,
  slug,
  image,
  datePublished,
  dateModified,
  author,
  authorUrl,
  description,
}) => {
  const baseUrl = "https://rentprompts.com";
  const blogUrl = `${baseUrl}/blog/${slug}`;

  const schemaData = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "mainEntityOfPage": {
      "@type": "WebPage",
      "@id": blogUrl
    },
    "headline": title,
    "image": image,
    "author": author
      ? {
          "@type": "Person",
          "name": author,
          // Ties the byline to the creator's public profile, which shows the
          // same name, so the post is attributable to a real person.
          ...(authorUrl && { "url": `${baseUrl}${authorUrl}` })
        }
      : { "@type": "Organization", "name": "RentPrompts", "url": baseUrl },
    "publisher": {
      "@type": "Organization",
      "name": "RentPrompts",
      "logo": {
        "@type": "ImageObject",
        "url": `${baseUrl}/meta-logo.jpg`
      }
    },
    ...(datePublished && { "datePublished": datePublished }),
    ...(dateModified && { "dateModified": dateModified }),
    ...(description && { "description": description })
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: jsonLdHtml(schemaData)
      }}
    />
  );
};

export default BlogPostSchema;
