"use client";
import type { JSX } from "react";

import React from "react";
import { sanitizeRichText } from "@/lib/sanitizeHtml";

const parseInlineStyle = (styleStr: string): React.CSSProperties => {
  const styleObj: Record<string, string> = {};
  if (!styleStr) return {};
  styleStr.split(";").forEach((declaration) => {
    const [prop, value] = declaration.split(":");
    if (!prop || !value) return;
    const key = prop.trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    styleObj[key] = value.trim();
  });
  return styleObj as React.CSSProperties;
};

interface RichTextProps {
  className?: string;
  content: any;
  /** Render authored h1 nodes as h2 (same look) when the page already has its own h1. */
  demoteH1?: boolean;
}

// A demoted author <h1> renders as <h2>; keep the h1 phone size, which globals.css otherwise
// overrides with the h2 rule (1.5rem !important) at <=768px.
const DEMOTED_H1_CLASS = "max-[768px]:!text-[1.875rem]";

const RichText: React.FC<RichTextProps> = ({ className, content, demoteH1 = false }) => {
  if (!content || !content.root || !content.root.children) {
    return <div className={className}>No content available</div>;
  }

  const renderNode = (node: any, index: number): React.ReactNode => {
    if (!node) {
      return null;
    }

    // Handle text nodes
    if (node.type === "text") {
      let element: React.ReactNode = node.text;

      // Apply text formatting
      if (node.format & 1) element = <strong key={index}>{element}</strong>;
      if (node.format & 2) element = <em key={index}>{element}</em>;
      if (node.format & 4) element = <u key={index}>{element}</u>;
      if (node.format & 8) element = <s key={index}>{element}</s>;

      // Apply inline styles if present
      if (node.style && node.style.trim()) {
        // Parse all CSS properties, not just color and background
        const styleObj = parseInlineStyle(node.style);
        
        
        // Use CSS custom properties to force the styles
        const customProps: Record<string, string> = {};
        if (styleObj.color) {
          customProps['--text-color'] = styleObj.color;
        }
        if (styleObj.backgroundColor) {
          customProps['--bg-color'] = styleObj.backgroundColor;
        }
        
        element = (
          <span 
            key={index} 
            style={{
              ...customProps,
              color: styleObj.color ? `var(--text-color)` : undefined,
              backgroundColor: styleObj.backgroundColor ? `var(--bg-color)` : undefined,
              ...styleObj
            }}
            className="rich-text-styled"
          >
            {element}
          </span>
        );
      }

      return element;
    }

    // Handle line breaks (empty lines)
    if (node.type === "linebreak") {
      return <br key={index} />;
    }

    // Handle BLOCK nodes (Lexical blocks like images) - BEFORE children check!
    if (node.type === "block") {
      // Render raw HTML blocks (e.g., tables saved verbatim from the editor)
      if (node.fields?.blockType === "rawHtml") {
        return (
          <div
            key={index}
            className="rich-text-raw-html"
            dangerouslySetInnerHTML={{ __html: sanitizeRichText(node.fields.html) }}
          />
        );
      }

      if (node.fields?.blockType === "image") {
        // Handle image field - can be either:
        // 1. A media relationship object: { id: "...", url: "..." }
        // 2. A URL string (for backwards compatibility)
        let blockImageSrc = "";
        const imageField = node.fields.image;
        
        if (typeof imageField === "object" && imageField?.url) {
          // Media relationship object
          blockImageSrc = imageField.url;
        } else if (typeof imageField === "string") {
          // Direct URL string
          blockImageSrc = imageField;
        }
        
        const width = node.fields.width;
        const height = node.fields.height;
        const float = node.fields.float;
        const display = node.fields.display;
        const margin = node.fields.margin;
        
        // Build dynamic styles
        const imageStyles: React.CSSProperties = {
          borderRadius: "0.5rem",
          objectFit: "contain", // Prevent image distortion
        };
        
        // Apply stored styles from editor
        if (width) {
          imageStyles.width = width;
          imageStyles.maxWidth = "100%"; // Ensure responsive
        }
        if (height) {
          imageStyles.height = height;
        }
        if (float) imageStyles.float = float as any;
        if (display) imageStyles.display = display as any;
        if (margin) imageStyles.margin = margin;
        
        // Add margins for aligned images
        if (float === "left" && !margin) {
          imageStyles.marginRight = "2rem";
          imageStyles.marginBottom = "1rem";
        } else if (float === "right" && !margin) {
          imageStyles.marginLeft = "2rem";
          imageStyles.marginBottom = "1rem";
        }
        
        // Fallback styles if not specified
        if (!width) {
          imageStyles.maxWidth = "100%";
          imageStyles.width = "auto";
        }
        if (!height && !width) imageStyles.height = "auto";
        if (!display) imageStyles.display = "block";
        if (!margin && !float) imageStyles.margin = "1rem 0";
        
        // Only render if we have a valid image source
        if (!blockImageSrc) {
          console.warn("Image block has no valid source:", node.fields);
          return null;
        }
        
        return (
          <img
            key={index}
            src={blockImageSrc}
            alt={node.fields.blockName || "Blog image"}
            style={imageStyles}
            loading="lazy"
          />
        );
      }
      
      // For other block types, render children if they exist
      if (node.children) {
        const children = node.children.map((child: any, i: number) => renderNode(child, i));
        return <div key={index}>{children}</div>;
      }
      
      return null;
    }

    // Handle element nodes with children
    if (node.children) {
      const children = node.children.map((child: any, i: number) => renderNode(child, i));

      switch (node.type) {
        case "paragraph":
          const paragraphInline = parseInlineStyle(node.style || "");
          return (
            // Inline style wins over the hardcoded default so editor spacing is preserved
            <div key={index} style={{ marginBottom: "0.2rem", ...paragraphInline }}>
              {children}
            </div>
          );

        case "root":
          return <React.Fragment key={index}>{children}</React.Fragment>;

        case "list": {
          const ListTag = node.listType === "bullet" ? "ul" : "ol";
          const hasBulletType = Boolean(node.bulletType);
          const defaultListStyle: React.CSSProperties =
            node.listType === "bullet"
              ? {
                  listStyleType: hasBulletType ? "none" : "disc",
                  margin: "0 0 1rem 1.5rem",
                  padding: 0,
                }
              : { listStyleType: "decimal", margin: "0 0 1rem 1.5rem", padding: 0 };
          const nodeListStyle = parseInlineStyle(node.style || "");
          const listProps: any = {
            key: index,
            style: { ...defaultListStyle, ...nodeListStyle },
          };
          if (node.bulletType) {
            listProps["data-bullet-type"] = node.bulletType;
          }
          return React.createElement(ListTag, listProps, children);
        }

        case "listitem": {
          const liInlineStyle = parseInlineStyle(node.style || "");
          const liDefaultStyle: React.CSSProperties = { marginBottom: "0.25rem" };
          return (
            <li key={index} style={{ ...liDefaultStyle, ...liInlineStyle }}>
              {children}
            </li>
          );
        }

        case "link":
          const linkInline = parseInlineStyle(node.style || "");
          return (
            <a
              key={index}
              href={node.fields?.url || node.url || "#"}
              target={node.fields?.newTab ? "_blank" : "_self"}
              rel={node.fields?.newTab ? "noopener noreferrer" : ""}
              style={{ color: "#3b82f6", textDecoration: "underline", ...linkInline }}
              title={node.fields?.url || node.url}
            >
              {children}
            </a>
          );

        case "image":
          const imageSrc = node.src || node.value?.url || node.url || "";
          return (
            <img
              key={index}
              src={imageSrc}
              alt={node.alt || "Blog image"}
              style={{
                maxWidth: "100%",
                height: "auto",
                display: "block",
                margin: "1rem 0",
                borderRadius: "0.5rem",
                objectFit: "contain",
              }}
              loading="lazy"
            />
          );

        case "upload":
          // Handle uploaded media references
          const mediaUrl = typeof node.value === "object" && node.value?.url 
            ? node.value.url 
            : node.value;
          
          return (
            <img
              key={index}
              src={mediaUrl || ""}
              // Uploader-supplied alt text when there is one; empty (decorative)
              // rather than the same generic "Blog image" on every picture.
              alt={(typeof node.value === "object" && typeof node.value?.alt === "string" && node.value.alt.trim()) || ""}
              style={{
                maxWidth: "100%",
                height: "auto",
                display: "block",
                margin: "1rem 0",
                borderRadius: "0.5rem",
                objectFit: "contain",
              }}
              loading="lazy"
            />
          );

      // In your RichText component, update the heading handling:
case "h1":
case "h2":
case "h3":
case "h4":
case "h5":
case "h6":
  const HeadingTag = node.type as keyof JSX.IntrinsicElements;
  const headingStyles: Record<string, React.CSSProperties> = {
    h1: { fontSize: "2rem", fontWeight: "bold", margin: "2rem 0 1rem" },
    h2: { fontSize: "1.75rem", fontWeight: "bold", margin: "1.75rem 0 0.875rem" },
    h3: { fontSize: "1.5rem", fontWeight: "bold", margin: "1.5rem 0 0.75rem" },
    h4: { fontSize: "1.25rem", fontWeight: "bold", margin: "1.25rem 0 0.625rem" },
    h5: { fontSize: "1.125rem", fontWeight: "bold", margin: "1.125rem 0 0.5rem" },
    h6: { fontSize: "1rem", fontWeight: "bold", margin: "1rem 0 0.5rem" },
  };
  const headingInline = parseInlineStyle(node.style || "");
  const headingText = node.children?.map((c: any) => c.text || "").join("") || "";
  const headingId = headingText.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + `-${index}`;
  return React.createElement(demoteH1 && HeadingTag === "h1" ? "h2" : HeadingTag, { key: index, id: headingId, ...(demoteH1 && HeadingTag === "h1" ? { className: DEMOTED_H1_CLASS } : {}), style: { ...headingStyles[HeadingTag], ...headingInline, scrollMarginTop: "100px" } }, children);

case "heading":
  // Handle the case where heading type is "heading" with a tag property
  if (node.tag && node.tag.match(/^h[1-6]$/)) {
    const HeadingTagFromProp = node.tag as keyof JSX.IntrinsicElements;
    const headingStyles: Record<string, React.CSSProperties> = {
      h1: { fontSize: "2rem", fontWeight: "bold", margin: "2rem 0 1rem" },
      h2: { fontSize: "1.75rem", fontWeight: "bold", margin: "1.75rem 0 0.875rem" },
      h3: { fontSize: "1.5rem", fontWeight: "bold", margin: "1.5rem 0 0.75rem" },
      h4: { fontSize: "1.25rem", fontWeight: "bold", margin: "1.25rem 0 0.625rem" },
      h5: { fontSize: "1.125rem", fontWeight: "bold", margin: "1.125rem 0 0.5rem" },
      h6: { fontSize: "1rem", fontWeight: "bold", margin: "1rem 0 0.5rem" },
    };
    const headingInline = parseInlineStyle(node.style || "");
    const headingTextFromProp = node.children?.map((c: any) => c.text || "").join("") || "";
    const headingIdFromProp = headingTextFromProp.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") + `-${index}`;
    return React.createElement(demoteH1 && HeadingTagFromProp === "h1" ? "h2" : HeadingTagFromProp, { key: index, id: headingIdFromProp, ...(demoteH1 && HeadingTagFromProp === "h1" ? { className: DEMOTED_H1_CLASS } : {}), style: { ...headingStyles[HeadingTagFromProp], ...headingInline, scrollMarginTop: "100px" } }, children);
  }
  return <div key={index}>{children}</div>;

        default:
          return children ? <div key={index}>{children}</div> : null;
      }
    }

    return null;
  };

  return <div className={className}>{content.root.children.map((node: any, i: number) => renderNode(node, i))}</div>;
};

export default RichText;