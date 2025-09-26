"use client";

import React from "react";

interface RichTextProps {
  className?: string;
  content: any;
}

const RichText: React.FC<RichTextProps> = ({ className, content }) => {
  if (!content || !content.root || !content.root.children) {
    return <div className={className}>No content available</div>;
  }

  const renderNode = (node: any, index: number): React.ReactNode => {
    if (!node) return null;

    // Handle text nodes
    if (node.type === "text") {
      let element: React.ReactNode = node.text;

      // Apply text formatting
      if (node.format & 1) element = <strong key={index}>{element}</strong>;
      if (node.format & 2) element = <em key={index}>{element}</em>;
      if (node.format & 4) element = <u key={index}>{element}</u>;
      if (node.format & 8) element = <s key={index}>{element}</s>;

      return element;
    }

    // Handle element nodes with children
    if (node.children) {
      const children = node.children.map((child: any, i: number) => renderNode(child, i));

      switch (node.type) {
        case "paragraph":
          return (
            <p key={index} style={{ marginBottom: "1rem" }}>
              {children}
            </p>
          );

        case "root":
          return <React.Fragment key={index}>{children}</React.Fragment>;

        case "list":
          const ListTag = node.listType === "bullet" ? "ul" : "ol";
          const listStyle =
            node.listType === "bullet"
              ? { listStyleType: "disc", margin: "0 0 1rem 1.5rem", padding: 0 }
              : { listStyleType: "decimal", margin: "0 0 1rem 1.5rem", padding: 0 };

          return React.createElement(ListTag, { key: index, style: listStyle }, children);

        case "listitem":
          return (
            <li key={index} style={{ marginBottom: "0.25rem" }}>
              {children}
            </li>
          );

        case "link":
          return (
            <a
              key={index}
              href={node.fields?.url || node.url || "#"}
              target={node.fields?.newTab ? "_blank" : "_self"}
              rel={node.fields?.newTab ? "noopener noreferrer" : ""}
              style={{ color: "#3b82f6", textDecoration: "underline" }}
              title={node.fields?.url || node.url}
            >
              {children}
            </a>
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
  return React.createElement(HeadingTag, { key: index, style: headingStyles[HeadingTag] }, children);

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
    return React.createElement(HeadingTagFromProp, { key: index, style: headingStyles[HeadingTagFromProp] }, children);
  }
  return <div key={index}>{children}</div>;
      }
    }

    return null;
  };

  return <div className={className}>{content.root.children.map((node: any, i: number) => renderNode(node, i))}</div>;
};

export default RichText;