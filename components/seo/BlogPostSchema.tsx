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
    "author": {
      "@type": author ? "Person" : "Organization",
      "name": author || "RentPrompts"
    },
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
