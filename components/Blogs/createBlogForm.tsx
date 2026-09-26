"use client";

import "../../components/Render/global.css";
import React, { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { track } from "@/lib/analytics";
import dynamic from "next/dynamic";
import QuillColorPicker from "./QuillColorPicker";
import QuillBulletPicker from "./QuillBulletPicker";

const ReactQuill = dynamic(
  async () => {
    await import("react-quill/dist/quill.snow.css");

    const ReactQuillModule = await import("react-quill");

    // Register image resize module
    if (typeof window !== "undefined") {
      const Quill = ReactQuillModule.default.Quill;

      if (Quill) {
        try {
          const ImageResize = (await import("quill-resize-image")).default;
          Quill.register("modules/imageResize", ImageResize);
        } catch (error) {
          console.error("Failed to register image resize module:", error);
        }
        try {
          const Parchment = Quill.import("parchment") as any;
          const BaseImage = Quill.import("formats/image");
          class ExtendedImage extends BaseImage {
            static formats(domNode) {
              const formats =
                (BaseImage.formats && BaseImage.formats(domNode)) || {};
              if (domNode.getAttribute("width"))
                formats.width = domNode.getAttribute("width");
              if (domNode.getAttribute("height"))
                formats.height = domNode.getAttribute("height");
              if (domNode.style && domNode.style.float)
                formats.float = domNode.style.float;
              if (domNode.style && domNode.style.display)
                formats.display = domNode.style.display;
              if (domNode.style && domNode.style.margin)
                formats.margin = domNode.style.margin;
              return formats;
            }
            format(name, value) {
              if (name === "width" || name === "height") {
                if (value) this.domNode.setAttribute(name, value);
                else this.domNode.removeAttribute(name);
              } else if (
                name === "float" ||
                name === "display" ||
                name === "margin"
              ) {
                if (value) this.domNode.style[name] = value;
                else this.domNode.style[name] = "";
              } else {
                super.format(name, value);
              }
            }
          }
          ExtendedImage.tagName = "IMG";
          Quill.register(ExtendedImage, true);

          const StyleAttributorClass =
            Parchment?.Attributor?.Style ?? Parchment?.StyleAttributor;

          // Register font & align as style-based (writes inline CSS, not classes)
          const FontStyle = Quill.import("attributors/style/font") as any;
          if (FontStyle) {
            FontStyle.whitelist = [
              "Aptos",
              "Arial",
              "Georgia",
              "Times New Roman",
              "Verdana",
              "Open Sans",
              "Roboto",
              "Montserrat",
              "Nunito",
              "DM Sans",
              "Merriweather",
              "EB Garamond",
              "Playfair Display",
              "Cormorant",
              "Cinzel",
              "Pacifico",
              "Dancing Script",
              "Great Vibes",
              "Lobster",
              "Raleway",
              "Poppins",
              "Bebas Neue",
              "Anton",
              "Abril Fatface",
            ];
            Quill.register(FontStyle, true);
          }

          const AlignStyle = Quill.import("attributors/style/align");
          if (AlignStyle) Quill.register(AlignStyle, true);

          // Register image-related custom style attributors (float, display, margin, width, height)
          // These are NOT built-in Quill attributors, so we must create them with StyleAttributor.
          if (StyleAttributorClass && Parchment?.Scope) {
            const FloatStyle = new StyleAttributorClass("float", "float", {
              scope: Parchment.Scope.INLINE,
              whitelist: ["left", "right", "none"],
            });
            const DisplayStyle = new StyleAttributorClass(
              "display",
              "display",
              {
                scope: Parchment.Scope.INLINE,
                whitelist: ["inline", "inline-block", "block"],
              },
            );
            const MarginStyle = new StyleAttributorClass("margin", "margin", {
              scope: Parchment.Scope.INLINE,
            });
            const WidthStyle = new StyleAttributorClass("width", "width", {
              scope: Parchment.Scope.INLINE,
            });
            const HeightStyle = new StyleAttributorClass("height", "height", {
              scope: Parchment.Scope.INLINE,
            });
            Quill.register(
              {
                "attributors/style/float": FloatStyle,
                "attributors/style/display": DisplayStyle,
                "attributors/style/margin": MarginStyle,
                "attributors/style/width": WidthStyle,
                "attributors/style/height": HeightStyle,
              },
              true,
            );
          }

          // Register header with all 6 levels
          const Header = Quill.import("formats/header");
          Header.whitelist = [1, 2, 3, 4, 5, 6];
          Quill.register(Header, true);

          // Register style-based attributors for color, background, and size
          const ColorStyle = Quill.import("attributors/style/color");
          Quill.register(ColorStyle, true);

          const BackgroundStyle = Quill.import("attributors/style/background");
          Quill.register(BackgroundStyle, true);

          const SizeStyle = Quill.import("attributors/style/size");
          Quill.register(SizeStyle, true);

          // Register TableEmbed to preserve tables
          const BlockEmbed = Quill.import("blots/block/embed");
          class TableEmbed extends BlockEmbed {
            static create(value: any) {
              const node = super.create() as HTMLElement;
              if (typeof value === "string") {
                node.innerHTML = value;
              } else if (value instanceof HTMLElement) {
                node.innerHTML = value.innerHTML;
                // Copy all attributes (like class, style, border, etc.)
                for (let i = 0; i < value.attributes.length; i++) {
                  const attr = value.attributes[i];
                  node.setAttribute(attr.name, attr.value);
                }
              }
              return node;
            }

            static value(node: HTMLElement) {
              return node.innerHTML;
            }
          }
          TableEmbed.blotName = "tableEmbed";
          TableEmbed.tagName = "table";
          Quill.register(TableEmbed, true);
        } catch (error) {
          console.error("Failed to extend Quill image formats:", error);
        }
      }
    }

    return ReactQuillModule;
  },
  {
    ssr: false,
  },
);

import TopHeader from "@/components/ui/topheader";
import { BlogCreateRouteSkeleton } from "@/components/ui/dashboard/routeSkeletons";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import StepNavigation from "../ui/dashboard/StepNavigation";
import ConfirmationModal from "../ui/dashboard/confirmdelete";
import { Maximize2, Minimize2, Upload } from "lucide-react";
import Image from "next/image";
import { useAuthModal } from "@/components/Auth/AuthModal";
import showdown from "showdown";

const BlogMultiStepForm = ({ user }) => {
  const router = useRouter();
  const { openModal } = useAuthModal();
  const searchParams = useSearchParams();
  const id = searchParams.get("Id");

  // Blog creation funnel — top: writer opened the create form (not editing).
  useEffect(() => {
    if (!id) track('BLOG_CREATE_STARTED', { source_page: '/dashboard/create/blog' })
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isPublishLoading, setisPublishLoading] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditorFullScreen, setIsEditorFullScreen] = useState(false);

  // Container div refs — used by QuillColorPicker to grab the Quill instance via DOM
  const quillContainerRef = useRef<HTMLDivElement>(null);
  const quillFullscreenContainerRef = useRef<HTMLDivElement>(null);
  // Direct ReactQuill refs — used to imperatively call quill.format() from custom toolbar
  const quillNormalRef = useRef<any>(null);
  const quillFsRef = useRef<any>(null);

  const toggleEditorFullScreen = () => {
    setIsEditorFullScreen(!isEditorFullScreen);
  };

  useEffect(() => {
    setIsClient(true);
  }, []);

  const STORAGE_KEY_FORM = "blogFormData";
  const STORAGE_KEY_STEP = "blogFormStep";

  const getStoredFormData = () => {
    if (typeof window === "undefined") return null;
    const savedData = localStorage.getItem(STORAGE_KEY_FORM);
    if (savedData) {
      const parsed = JSON.parse(savedData);
      // richText is NOT stored in localStorage to avoid quota issues
      // Only other fields are restored
      return parsed;
    }
    return null;
  };

  const getStoredStep = () => {
    if (typeof window === "undefined") return 1;
    const savedStep = localStorage.getItem(STORAGE_KEY_STEP);
    return savedStep ? parseInt(savedStep, 10) : 1;
  };

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    richText: "",
    images: [],
    tags: "",
    time: "",
    needsApproval: false,
    user: null,
    status: "pending",
  });

  const validateStep1 = () => {
    if (!formData.title || !formData.content) {
      toast.error("Please fill in all fields before proceeding.");
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    const hasRichTextContent = () => {
      if (!formData.richText) return false;

      const textContent = formData.richText.replace(/<[^>]*>/g, "").trim();
      return textContent.length > 0;
    };

    if (!hasRichTextContent()) {
      toast.error("Please add content to the blog editor before proceeding.");
      return false;
    }
    return true;
  };

  const validateStep3 = () => {
    let isValid = true;

    // Reset errors
    setTagError("");
    setTimeError("");
    setError("");

    // Validate tags
    if (!formData.tags || formData.tags.trim() === "") {
      setTagError("Please select a tag for your blog");
      isValid = false;
    }

    // Validate reading time
    if (
      !formData.time ||
      formData.time === "" ||
      parseInt(formData.time) <= 0
    ) {
      setTimeError("Please enter a valid reading time (minimum 1 minute)");
      isValid = false;
    }

    // Validate images
    if (!formData.images || formData.images.length === 0) {
      setError("Please upload at least one image for your blog");
      isValid = false;
    }

    return isValid;
  };

  const [isBlurred, setIsBlurred] = useState(true);
  const [error, setError] = useState("");
  const [tagError, setTagError] = useState("");
  const [timeError, setTimeError] = useState("");
  const [imageUpload, setImageUpload] = useState(false);
  const [inlineImages, setInlineImages] = useState<any[]>([]);
  const fileInputRef = useRef(null);
  const mdFileInputRef = useRef<HTMLInputElement>(null);

  const [loading, setLoading] = useState(false);

  const tagOptions = [
    { label: "Case Study", value: "casestudy" },
    { label: "Development", value: "development" },
    { label: "Learning", value: "learning" },
    { label: "Research", value: "research" },
    { label: "Explore Rentprompts", value: "explore rentprompts" },
  ];

  useEffect(() => {
    if (isClient) {
      const savedFormData = getStoredFormData();
      const savedStep = getStoredStep();

      if (savedFormData && !id) {
        setFormData((prev) => ({
          ...prev,
          ...savedFormData,
          status: savedFormData.status || "pending",
        }));
      }
      if (savedStep && !id) setStep(savedStep);

      if (!id) {
        setStep(1);
      } else {
        setStep(savedStep);
      }
    }
  }, [isClient, id]);

  // Save form data to localStorage (always strip images from richText)
  useEffect(() => {
    if (isClient && !id) {
      try {
        // Extract text content from richText HTML (remove images and empty elements)
        const extractTextFromHTML = (html: string): string => {
          if (!html) return "";

          // Create a temporary div to parse HTML
          const tempDiv = document.createElement("div");
          tempDiv.innerHTML = html;

          // Remove all img tags to prevent localStorage quota errors
          const images = tempDiv.querySelectorAll("img");
          images.forEach((img) => img.remove());

          // Remove empty paragraphs and other empty elements.
          // IMPORTANT: Do NOT remove <br> elements — they represent intentional
          // blank lines in Quill (<p><br></p>) and must be preserved.
          const removeEmptyElements = (element: HTMLElement) => {
            const children = Array.from(element.children);
            children.forEach((child) => {
              const childTag = (child as HTMLElement).tagName?.toLowerCase();

              // Never touch <br> — it's a meaningful blank-line marker in Quill
              if (childTag === "br") return;

              // Recursively check children first
              removeEmptyElements(child as HTMLElement);

              // Remove if element is truly empty (no text, no children including <br>)
              if (
                child.textContent?.trim() === "" &&
                child.children.length === 0
              ) {
                child.remove();
              }
            });
          };

          removeEmptyElements(tempDiv);

          // If everything is empty, return empty string
          const finalContent = tempDiv.innerHTML.trim();
          if (
            finalContent === "" ||
            finalContent === "<p></p>" ||
            finalContent === "<p><br></p>"
          ) {
            return "";
          }

          // Return the HTML without images and empty elements
          return finalContent;
        };

        const textOnlyRichText = extractTextFromHTML(formData.richText);

        // Save form data with text-only richText (no images)
        const formDataToSave = {
          ...formData,
          richText: textOnlyRichText,
        };

        localStorage.setItem(STORAGE_KEY_FORM, JSON.stringify(formDataToSave));
        localStorage.setItem(STORAGE_KEY_STEP, step.toString());
      } catch (error: any) {
        console.error("Error saving to localStorage:", error);
      }
    }
  }, [formData, step, isClient, id]);

  const totalSteps = 3;
  const handleInputChange = (field, value) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      return updated;
    });

    // Clear specific errors when user types
    if (field === "time") setTimeError("");
    if (field === "tags") setTagError("");
  };

  const handleMdFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.endsWith(".md")) {
      toast.error("Please upload a valid .md (Markdown) file.");
      return;
    }

    try {
      const text = await file.text();

      let mdContent = text;
      let yamlMetadata: Record<string, string> = {};

      // Match and strip YAML frontmatter block
      const frontmatterMatch = text.match(/^\s*---\r?\n([\s\S]*?)\r?\n---\r?\n/);
      if (frontmatterMatch) {
        const yamlText = frontmatterMatch[1];
        mdContent = text.replace(frontmatterMatch[0], "");

        // Simple key-value YAML parser
        const lines = yamlText.split("\n");
        lines.forEach((line) => {
          const colonIndex = line.indexOf(":");
          if (colonIndex !== -1) {
            const key = line.substring(0, colonIndex).trim().toLowerCase();
            let value = line.substring(colonIndex + 1).trim();
            // Remove wrapping quotes if present
            if (
              (value.startsWith('"') && value.endsWith('"')) ||
              (value.startsWith("'") && value.endsWith("'"))
            ) {
              value = value.substring(1, value.length - 1);
            }
            yamlMetadata[key] = value;
          }
        });
      }

      // Extract title: prioritize frontmatter title, fallback to first H1, then filename
      let extractedTitle = yamlMetadata["title"] || "";
      if (!extractedTitle) {
        const titleMatch = mdContent.match(/^#\s+(.+)/m);
        extractedTitle = titleMatch
          ? titleMatch[1].trim()
          : file.name.replace(/\.md$/, "");
      }

      // Remove the first H1 heading from the body so it doesn't repeat in the editor
      const titleMatch = mdContent.match(/^#\s+(.+)/m);
      const bodyText = titleMatch ? mdContent.replace(/^#\s+.+\n?/, "") : mdContent;

      // Extract synopsis: prioritize frontmatter description/excerpt, fallback to first paragraph
      let synopsis = yamlMetadata["metadescription"] || yamlMetadata["description"] || yamlMetadata["excerpt"] || "";
      if (!synopsis) {
        const firstParagraph = bodyText
          .split(/\n\n+/)
          .map((p) => p.trim())
          .find((p) => p && !p.startsWith("#") && !p.startsWith("```"));
        const plainSynopsis = (firstParagraph ?? "")
          .replace(/[*_`#>~\[\]!]/g, "")
          .replace(/\(https?:\/\/[^\)]+\)/g, "")
          .trim();
        synopsis = plainSynopsis.split(/\s+/).slice(0, 40).join(" ");
      }

      // Extract reading time (time or readingtime)
      let readingTime = yamlMetadata["readingtime"] || yamlMetadata["time"] || "";
      if (readingTime) {
        readingTime = readingTime.replace(/\D/g, "");
      }

      // Extract tags: check if matches any whitelist tag
      let tags = yamlMetadata["tags"] || "";
      if (tags.startsWith("[") && tags.endsWith("]")) {
        tags = tags.substring(1, tags.length - 1);
      }
      const tagList = tags.split(",").map((t) => t.trim().toLowerCase());
      const matchedTag = tagOptions.find((opt) => tagList.includes(opt.value))?.value || "";

      // Convert clean markdown body (excluding frontmatter) to HTML for Quill
      const converter = new showdown.Converter({
        tables: true,
        ghCodeBlocks: true,
        strikethrough: true,
        tasklists: true,
        openLinksInNewWindow: true,
      });
      const html = converter.makeHtml(bodyText);

      setFormData((prev) => ({
        ...prev,
        title: extractedTitle,
        content: synopsis,
        richText: html,
        time: readingTime || prev.time,
        tags: matchedTag || prev.tags,
      }));

      toast.success("Markdown file imported! Review and edit before publishing.");
    } catch (err) {
      console.error(err);
      toast.error("Failed to read the file. Please try again.");
    }

    // Reset input so same file can be re-imported if needed
    if (mdFileInputRef.current) mdFileInputRef.current.value = "";
  };

  const payloadRichTextToHTML = (richText: any): string => {
    if (!richText) return "";

    const root = richText.root || richText;
    if (!Array.isArray(root.children)) return "";

    const renderNode = (node: any): string => {
      if (!node) return "";

      switch (node.type) {
        case "text": {
          let formatted = node.text || "";
          if (node.format & 1) formatted = `<b>${formatted}</b>`;
          if (node.format & 2) formatted = `<i>${formatted}</i>`;
          if (node.format & 4) formatted = `<u>${formatted}</u>`;

          // Apply inline styles (color, background-color, font-family) if present
          if (node.style && node.style.trim()) {
            // Quill's whitelist matcher fails if the font-family has quotes (e.g. "Dancing Script")
            // We must strip quotes/&quot; so it becomes exactly: font-family: Dancing Script
            const cleanStyle = node.style.replace(/font-family:\s*(?:["']|&quot;)([^"']+?)(?:["']|&quot;)/g, 'font-family: $1');
            formatted = `<span style="${cleanStyle}">${formatted}</span>`;
          }

          return formatted;
        }

        case "linebreak":
          // Lexical linebreak node = blank line in Quill (<br> inside a paragraph)
          return "<br>";

        case "link":
          const url = node.fields?.url || node.url || "#";
          const linkStyle =
            node.style && node.style.trim() ? ` style="${node.style}"` : "";
          return `<a href="${url}"${linkStyle}>${node.children?.map(renderNode).join("")}</a>`;

        case "paragraph":
          const pStyle =
            node.style && node.style.trim() ? ` style="${node.style}"` : "";
          return `<p${pStyle}>${node.children?.map(renderNode).join("") || ""}</p>`;

        case "list": {
          const listTag = node.listType === "number" ? "ol" : "ul";
          // Prefer bulletType (custom style) over legacy listStyleType
          const bulletType = node.bulletType as string | undefined;
          const listStyleType = node.listStyleType as string | undefined;
          const listStyle = bulletType
            ? `list-style:none;padding-left:20px;`
            : listStyleType
              ? `list-style-type:${listStyleType};padding-left:20px;`
              : `list-style:${node.listType === "number" ? "decimal" : "disc"};padding-left:20px;`;
          const bulletAttr = bulletType
            ? ` data-bullet-type="${bulletType}"`
            : "";
          const items = node.children
            ?.map((li: any) => {
              const liStyle = bulletType
                ? ` style="padding-left:1.4em;position:relative;"`
                : li.listStyleType
                  ? ` style="list-style-type:${li.listStyleType};"`
                  : "";
              return `<li${liStyle}>${li.children?.map(renderNode).join("") || ""}</li>`;
            })
            .join("");
          return `<${listTag}${bulletAttr} style="${listStyle}">${items}</${listTag}>`;
        }

        case "image":
          return `<img src="${node.src}" alt="${node.alt || ""}" />`;

        case "block":
          // Handle rawHtml blocks (used to preserve <table> HTML round-trips)
          if (node.fields?.blockType === "rawHtml") {
            return node.fields.html || "";
          }

          // Handle Lexical block nodes (e.g., image blocks)
          if (node.fields?.blockType === "image") {
            // Extract image URL - handle both object and string formats
            let imgSrc = "";
            if (
              typeof node.fields.image === "object" &&
              node.fields.image?.url
            ) {
              imgSrc = node.fields.image.url;
            } else if (typeof node.fields.image === "string") {
              imgSrc = node.fields.image;
            }

            const imgAlt = node.fields.blockName || "";
            const width = node.fields.width;
            const height = node.fields.height;
            const float = node.fields.float;
            const display = node.fields.display;
            const margin = node.fields.margin;

            // Build style string and attributes
            let styleStr = "";
            let attrs = "";

            if (width) {
              styleStr += `width:${width};`;
              // Also add as attribute if it's a pixel value for ReactQuill resizer
              const widthNum = width.replace(/px$/, "");
              if (/^\d+(\.\d+)?px$/.test(width)) {
                attrs += ` width="${widthNum}"`;
              }
            }
            if (height) {
              styleStr += `height:${height};`;
              const heightNum = height.replace(/px$/, "");
              if (/^\d+(\.\d+)?px$/.test(height)) {
                attrs += ` height="${heightNum}"`;
              }
            }
            if (float) styleStr += `float:${float};`;
            if (display) styleStr += `display:${display};`;
            if (margin) styleStr += `margin:${margin};`;

            return `<img src="${imgSrc}" alt="${imgAlt}"${attrs} ${styleStr ? `style="${styleStr}"` : ""} />`;
          }
          return node.children?.map(renderNode).join("") || "";

        case "heading":
          if (node.tag && node.tag.match(/^h[1-6]$/)) {
            const hStyle =
              node.style && node.style.trim() ? ` style="${node.style}"` : "";
            return `<${node.tag}${hStyle}>${node.children?.map(renderNode).join("")}</${node.tag}>`;
          }
          return `<div>${node.children?.map(renderNode).join("")}</div>`;

        default:
          if (node.type?.match(/^h[1-6]$/)) {
            const hStyle2 =
              node.style && node.style.trim() ? ` style="${node.style}"` : "";
            return `<${node.type}${hStyle2}>${node.children?.map(renderNode).join("")}</${node.type}>`;
          }
          return node.children?.map(renderNode).join("") || "";
      }
    };

    return root.children.map(renderNode).join("");
  };

  useEffect(() => {
    if (!user) {
      openModal("signin");
    }
  }, [user]);

  useEffect(() => {
    if (id) {
      const fetchBlogs = async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/getBlogById/${id}`,
            {
              method: "GET",
              credentials: "include",
            },
          );

          if (response.ok) {
            const Blog = await response.json();
            const blogsData = Blog.blogData;

            // Extract image URL to ID mappings from the original richText
            const imageUrlToIdMap = new Map<string, string>();
            const extractImageMappings = (node: any) => {
              if (!node) return;

              if (node.type === "block" && node.fields?.blockType === "image") {
                const imageData = node.fields.image;
                if (
                  typeof imageData === "object" &&
                  imageData?.url &&
                  imageData?.id
                ) {
                  imageUrlToIdMap.set(imageData.url, imageData.id);
                }
              }

              if (node.children && Array.isArray(node.children)) {
                node.children.forEach(extractImageMappings);
              }
            };

            if (blogsData?.richText?.root) {
              extractImageMappings(blogsData.richText.root);
            }

            // Store the mapping in a ref or state for later use
            // We'll store it in sessionStorage with the blog ID as key
            if (imageUrlToIdMap.size > 0) {
              sessionStorage.setItem(
                `blog-image-map-${id}`,
                JSON.stringify(Array.from(imageUrlToIdMap.entries())),
              );
            }

            const richTextHTML = payloadRichTextToHTML(
              blogsData?.richText || {},
            );
            const blogStatus = blogsData.status;

            setFormData({
              title: blogsData?.title || "",
              content: blogsData?.content || "",
              richText: richTextHTML,
              images: blogsData?.images || "",
              tags: blogsData?.tags || "",
              time: blogsData?.time || "",
              status: blogStatus,
              needsApproval: blogsData?.needsApproval || false,
              user: user?.id,
            });

            if (formData.images) {
              setImageUpload(true);
            }
          } else {
            console.error("Failed to fetch blog data.");
          }
        } catch (error) {
          console.error("Error fetching blogs:", error);
        }
      };

      fetchBlogs();
    }
  }, [id]);

  // Restore custom DOM attributes (like data-bullet-type) that Quill strips on initial load
  useEffect(() => {
    if (!isClient || !formData.richText) return;

    const activeContainerRef = isEditorFullScreen ? quillFullscreenContainerRef : quillContainerRef;
    
    const syncBullets = () => {
      if (!activeContainerRef.current) return;
      const qlEditor = activeContainerRef.current.querySelector(".ql-editor");
      if (!qlEditor) return;

      const dummy = document.createElement("div");
      dummy.innerHTML = formData.richText;
      const originalUls = Array.from(dummy.querySelectorAll("ul"));
      const editorUls = Array.from(qlEditor.querySelectorAll("ul"));
      
      let changed = false;
      originalUls.forEach((origUl, index) => {
        const bulletType = origUl.getAttribute("data-bullet-type");
        if (bulletType && editorUls[index]) {
          if (editorUls[index].getAttribute("data-bullet-type") !== bulletType) {
            editorUls[index].setAttribute("data-bullet-type", bulletType);
            changed = true;
          }
        }
      });
      
      if (changed) {
         const quillRef = isEditorFullScreen ? quillFsRef : quillNormalRef;
         if (quillRef.current) {
            const quill = quillRef.current.getEditor();
            if (quill && quill.update) quill.update("user");
         }
      }
    };

    // ReactQuill renders the DOM asynchronously. We run this immediately
    // and also schedule a few retries to guarantee we catch the DOM after it updates.
    syncBullets();
    const timeouts = [10, 50, 150, 300, 500].map(ms => setTimeout(syncBullets, ms));

    return () => timeouts.forEach(clearTimeout);
  }, [formData.richText, isEditorFullScreen, isClient]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) {
      setError("No files selected.");
      return;
    }
    if (files.length > 1) {
      toast("You can only upload up to 1 images.");
      e.target.value = "";
      return;
    }

    const validFiles = Array.from(files);

    if (validFiles.length > 0) {
      setLoading(true);
      setImageUpload(false);
      const fileFormData = new FormData();
      validFiles.forEach((file) => fileFormData.append("file", file));

      try {
        const mediaRes = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media?depth=0`,
          {
            method: "POST",
            credentials: "include",
            body: fileFormData,
          },
        );

        const mediaData = await mediaRes.json();
        if (mediaRes.ok) {
          const uploadedImages = Array.isArray(mediaData.doc)
            ? mediaData.doc.map(
                (item: { id: string; url: string; filename: string }) => ({
                  id: item?.id,
                  image: item?.url,
                  filename: item?.filename,
                }),
              )
            : mediaData.doc?.url
              ? [
                  {
                    id: mediaData?.doc?.id,
                    image: mediaData?.doc?.url,
                    filename: mediaData?.doc?.filename,
                  },
                ]
              : [];
          setFormData((prevData) => ({
            ...prevData,
            images: uploadedImages,
          }));
          setImageUpload(true);
          setLoading(false);

          setError("");
        } else {
          setLoading(false);
          setError("Media upload failed. Please try again.");
        }
      } catch (mediaError) {
        setLoading(false);
        setError("Media upload failed. Please try again.");
      }
    } else {
      setLoading(false);
      setError("Please select valid image files (max 2MB each).");
    }
  };
  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        user: user.id,
      }));
    }
  }, [user]);

  const handleTagClick = (tagValue) => {
    setFormData((prevData) => ({
      ...prevData,
      tags: tagValue,
    }));
    setTagError(""); // Clear error when user selects a tag
  };

  const nextStep = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const formatTime = () => {
    const totalMinutes = parseInt(formData.time) || 0;
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    let formattedTime = "";
    if (hours) {
      formattedTime += `${hours} hour ${hours > 1 ? "s" : ""}`;
    }
    if (minutes) {
      if (formattedTime) formattedTime += " and ";
      formattedTime += `${minutes} minute${minutes > 1 ? "s" : ""}`;
    }
    return formattedTime || "0 minutes";
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsBlurred(false);
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  // Handle copying and pasting images into the editor
  const handleQuillPaste = async (e: React.ClipboardEvent<HTMLDivElement>) => {
    const clipboardData = e.clipboardData;
    if (!clipboardData || !clipboardData.items) return;

    let hasImage = false;
    for (let i = 0; i < clipboardData.items.length; i++) {
      if (clipboardData.items[i].type.indexOf("image") !== -1) {
        hasImage = true;
        break;
      }
    }

    // Only intercept if there's an actual image file being pasted. Let text paste normally.
    if (!hasImage) return;

    // IMPORTANT: Both preventDefault AND stopPropagation are needed.
    // - preventDefault: stops the browser from inserting raw clipboard content
    // - stopPropagation: stops Quill's OWN clipboard module from also firing —
    //   Quill reads clipboardData directly and does NOT check defaultPrevented,
    //   so without stopPropagation it inserts a broken blob/file reference on top
    //   of our uploaded image (causing the MP4 icon / invisible image bug).
    e.preventDefault();
    e.stopPropagation();

    for (let i = 0; i < clipboardData.items.length; i++) {
      const item = clipboardData.items[i];
      if (item.type.indexOf("image") !== -1) {
        const file = item.getAsFile();
        if (file) {
          await uploadPastedImage(file);
        }
      }
    }
  };

  const uploadPastedImage = async (file: File) => {
    const toastId = toast.loading("Uploading pasted image...");

    // Get the Quill instance from the active container's .ql-container DOM element.
    // ReactQuill (class component) stores the quill instance as __quill on .ql-container.
    const activeContainerRef = isEditorFullScreen
      ? quillFullscreenContainerRef
      : quillContainerRef;
    const container = activeContainerRef.current;
    const qlContainer = container?.querySelector(".ql-container") as any;
    const quill = qlContainer?.__quill;

    if (!quill) {
      toast.error("Editor instance not initialized.", { id: toastId });
      return;
    }

    const fileFormData = new FormData();
    fileFormData.append("file", file);

    try {
      const mediaRes = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media?depth=0`,
        {
          method: "POST",
          credentials: "include",
          body: fileFormData,
        },
      );

      const mediaData = await mediaRes.json();
      if (mediaRes.ok) {
        // Handle payload array or object responses
        const doc = Array.isArray(mediaData.doc)
          ? mediaData.doc[0]
          : mediaData.doc;
        const url = doc?.url;
        const id = doc?.id;
        const filename = doc?.filename || file.name;

        if (url) {
          // Ensure the URL is absolute — Payload sometimes returns a relative path.
          // Quill will insert it as-is into the <img src>, and we need the stored URL
          // to exactly match imgSrc from getAttribute("src") in htmlToPayloadRichText.
          const absoluteUrl = url.startsWith("http")
            ? url
            : `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}${url}`;

          // 1. Maintain in separate inline map so Payload compiler maps the ID properly on save.
          // Key must be 'url' (not 'image') to match Structure 2 in htmlToPayloadRichText.
          setInlineImages((prev) => [
            ...prev,
            { id, url: absoluteUrl, filename },
          ]);

          // 2. Insert into the editor with the absolute URL (ensures src matches dict lookup)
          const range = quill.getSelection(true);
          const index = range ? range.index : quill.getLength();
          quill.insertEmbed(index, "image", absoluteUrl);
          quill.setSelection(index + 1);

          toast.success("Image added from clipboard!", { id: toastId });
        } else {
          throw new Error("Missing URL in server response");
        }
      } else {
        throw new Error("Upload failed on server");
      }
    } catch (err) {
      console.error("Paste upload error:", err);
      toast.error("Failed to upload pasted image. Please try again.", {
        id: toastId,
      });
    }
  };

  // Custom toolbar ID — Quill will attach to this container
  const TOOLBAR_ID = "quill-custom-toolbar";
  const TOOLBAR_FULLSCREEN_ID = "quill-custom-toolbar-fs";

  const modules = React.useMemo(
    () => ({
      toolbar: {
        container: `#${TOOLBAR_ID}`,
      },
      clipboard: {
        matchVisual: false,
      },
      imageResize: {},
    }),
    [],
  );

  const modulesFullscreen = React.useMemo(
    () => ({
      toolbar: {
        container: `#${TOOLBAR_FULLSCREEN_ID}`,
      },
      clipboard: {
        matchVisual: false,
      },
      imageResize: {},
    }),
    [],
  );

  const formats = [
    "header",
    "list",
    "bullet",
    "ordered",
    "indent",
    "align",
    "font",
    "bold",
    "italic",
    "underline",
    "strike",
    "blockquote",
    "code",
    "code-block",
    "divider",
    "color",
    "background",
    "link",
    "image",
    "width",
    "height",
    "float",
    "display",
    "margin",
    "tableEmbed",
  ];

  // Helper function to check if image source is base64
  const isBase64Image = (src: string): boolean => {
    return src.startsWith("data:image/");
  };

  // Helper function to upload base64 image to media collection
  const uploadBase64Image = async (
    base64String: string,
  ): Promise<{ id: string; url: string } | null> => {
    try {
      // Extract the base64 data and mime type
      const matches = base64String.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        throw new Error("Invalid base64 string");
      }

      const mimeType = matches[1];
      const base64Data = matches[2];

      // Convert base64 to blob
      const byteCharacters = atob(base64Data);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      const byteArray = new Uint8Array(byteNumbers);
      const blob = new Blob([byteArray], { type: mimeType });

      // Create a file from blob
      const extension = mimeType.split("/")[1];
      const fileName = `blog-image-${Date.now()}.${extension}`;
      const file = new File([blob], fileName, { type: mimeType });

      // Upload to media collection
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media?depth=0`,
        {
          method: "POST",
          credentials: "include",
          body: formData,
        },
      );

      if (!response.ok) {
        throw new Error("Failed to upload image");
      }

      const mediaData = await response.json();
      return {
        id: mediaData.doc?.id || "",
        url: mediaData.doc?.url || "",
      };
    } catch (error) {
      console.error("Error uploading base64 image:", error);
      return null;
    }
  };

  const htmlToPayloadRichText = async (
    htmlString: string,
    images: any[] = [],
    blogId?: string,
  ): Promise<any> => {
    try {
      if (!htmlString || htmlString.trim() === "") {
        return {
          root: {
            children: [],
            direction: "ltr",
            format: "",
            indent: 0,
            type: "root",
            version: 1,
          },
        };
      }

      // Safety check: if htmlString is already an object (Payload format), return it as-is
      if (typeof htmlString === "object") {
        console.warn(
          "htmlToPayloadRichText received an object instead of HTML string, returning as-is",
        );
        return htmlString;
      }

      const isValidUrl = (url: string): boolean => {
        try {
          new URL(url);
          return true;
        } catch (e) {
          return false;
        }
      };

      const parser = new DOMParser();
      const doc = parser.parseFromString(htmlString, "text/html");

      // Find all images with base64 sources and upload them
      const imgElements = doc.querySelectorAll("img");
      const base64UploadPromises: Promise<void>[] = [];

      imgElements.forEach((img) => {
        const src = img.getAttribute("src");
        if (src && isBase64Image(src)) {
          // Upload base64 image and replace src
          const uploadPromise = uploadBase64Image(src)
            .then((mediaData) => {
              if (mediaData && mediaData.url) {
                img.setAttribute("src", mediaData.url);
                // Store media ID as a data attribute for later use
                img.setAttribute("data-media-id", mediaData.id);
              }
            })
            .catch((error) => {
              console.error("Failed to upload base64 image:", error);
              // Keep the base64 image if upload fails
            });
          base64UploadPromises.push(uploadPromise);
        }
      });

      // Wait for all base64 images to be uploaded
      await Promise.all(base64UploadPromises);

      const processNode = (node: Node, inheritedFormat = 0): any[] => {
        const results: any[] = [];

        node.childNodes.forEach((childNode) => {
          if (childNode.nodeType === Node.TEXT_NODE) {
            const text = childNode.textContent;
            if (text && text.trim() !== "") {
              results.push({
                detail: 0,
                format: inheritedFormat,
                mode: "normal",
                style: "",
                text,
                type: "text",
                version: 1,
              });
            } else if (text && text.includes(" ")) {
              results.push({
                detail: 0,
                format: inheritedFormat,
                mode: "normal",
                style: "",
                text: " ",
                type: "text",
                version: 1,
              });
            }
          } else if (childNode.nodeType === Node.ELEMENT_NODE) {
            const element = childNode as HTMLElement;
            const tag = element.tagName.toLowerCase();

            let currentFormat = inheritedFormat;
            if (tag === "b" || tag === "strong") currentFormat |= 1;
            if (tag === "i" || tag === "em") currentFormat |= 2;
            if (tag === "u") currentFormat |= 4;

            const elementChildren = processNode(element, currentFormat);

            // Handle elements with inline styles (span, strong, b, em, i, u)
            if (["span", "strong", "b", "em", "i", "u"].includes(tag)) {
              const style = element.getAttribute("style") || "";

              if (style.trim()) {
                // Preserve ALL inline styles (color, background-color, font-family, etc.)
                const styledChildren = elementChildren.map((child) => {
                  if (child.type === "text") {
                    // Merge with any existing style the child may already have
                    const existingStyle = child.style ? child.style.trim() : "";
                    const merged = existingStyle
                      ? `${existingStyle}; ${style.trim()}`
                      : style.trim();
                    return { ...child, style: merged };
                  }
                  return child;
                });
                results.push(...styledChildren);
              } else {
                // No inline styles — just pass children through (preserving bold/italic format bits)
                results.push(...elementChildren);
              }
            } else if (tag === "p") {
              const style = element.getAttribute("style") || "";
              results.push({
                children: elementChildren,
                direction: "ltr",
                format: "",
                indent: 0,
                type: "paragraph",
                style,
                version: 1,
              });
            } else if (tag === "a") {
              let href = element.getAttribute("href") || "#";
              const target = element.getAttribute("target") || "_self";
              const style = element.getAttribute("style") || "";

              if (href !== "#" && !isValidUrl(href)) {
                if (href.startsWith("www.")) {
                  href = `https://${href}`;
                } else if (
                  !href.startsWith("http") &&
                  href.includes(".") &&
                  !href.includes(" ")
                ) {
                  href = `https://${href}`;
                }

                if (!isValidUrl(href)) {
                  href = "";
                }
              }

              results.push({
                children: elementChildren,
                direction: "ltr",
                fields: {
                  linkType: "custom",
                  newTab: target === "_blank",
                  url: href,
                },
                format: "",
                indent: 0,
                type: "link",
                style,
                version: 1,
              });
            } else if (["ul", "ol"].includes(tag)) {
              const listStyle = element.getAttribute("style") || "";
              const listStyleMatch = listStyle.match(
                /list-style(?:-type)?:\s*([^;]+)/,
              );
              const listStyleType = listStyleMatch
                ? listStyleMatch[1].trim()
                : undefined;
              // Capture custom bullet type stored as data-bullet-type attribute
              const bulletType =
                element.getAttribute("data-bullet-type") || undefined;

              const listItems = Array.from(element.children)
                .filter((li) => li.tagName.toLowerCase() === "li")
                .map((li, index) => {
                  const liStyle =
                    (li as HTMLElement).getAttribute("style") || "";
                  const liStyleMatch = liStyle.match(
                    /list-style(?:-type)?:\s*([^;]+)/,
                  );
                  return {
                    children: processNode(li, currentFormat),
                    direction: "ltr",
                    format: "",
                    indent: 0,
                    type: "listitem",
                    // Payload 3.90 requires a numeric position on every list item.
                    value: index + 1,
                    ...(liStyleMatch
                      ? { listStyleType: liStyleMatch[1].trim() }
                      : {}),
                    version: 1,
                  };
                });

              results.push({
                children: listItems,
                direction: "ltr",
                format: "",
                indent: 0,
                type: "list",
                // Payload 3.90 rejects list nodes without tag ("List tag must be one of ol, ul").
                tag: tag === "ol" ? "ol" : "ul",
                listType: tag === "ol" ? "number" : "bullet",
                ...(listStyleType ? { listStyleType } : {}),
                ...(bulletType ? { bulletType } : {}),
                version: 1,
              });
            } else if (tag === "img") {
              const imgSrc = element.getAttribute("src") || "";
              const imgAlt = element.getAttribute("alt") || "";
              const imgStyle = element.getAttribute("style") || "";

              // Extract dimensions from style attribute
              const widthMatch = imgStyle.match(/width:\s*([^;]+)/);
              const heightMatch = imgStyle.match(/height:\s*([^;]+)/);
              const floatMatch = imgStyle.match(/float:\s*([^;]+)/);
              const displayMatch = imgStyle.match(/display:\s*([^;]+)/);
              const marginMatch = imgStyle.match(/margin(?:-left)?:\s*([^;]+)/);

              // Also check width/height attributes (used when dragging to resize)
              const attrWidth = element.getAttribute("width");
              const attrHeight = element.getAttribute("height");

              // Prioritize style values, fallback to attributes, add 'px' if numeric
              let finalWidth = widthMatch ? widthMatch[1].trim() : undefined;
              let finalHeight = heightMatch ? heightMatch[1].trim() : undefined;

              if (!finalWidth && attrWidth) {
                finalWidth = /^\d+$/.test(attrWidth)
                  ? `${attrWidth}px`
                  : attrWidth;
              }
              if (!finalHeight && attrHeight) {
                finalHeight = /^\d+$/.test(attrHeight)
                  ? `${attrHeight}px`
                  : attrHeight;
              }

              // For Lexical editor, create an upload block node with style info
              // Check if we have a media ID (from uploaded base64 image)
              let mediaId = element.getAttribute("data-media-id");

              // If no media ID attribute, try to find the media ID from the images array by matching the URL
              if (!mediaId && imgSrc) {
                console.log("Looking up media ID for image URL:", imgSrc);

                // First, try to get the mapping from sessionStorage (for edited blogs)
                const storedMapping = blogId
                  ? sessionStorage.getItem(`blog-image-map-${blogId}`)
                  : null;
                if (storedMapping) {
                  try {
                    const imageMap = new Map<string, string>(
                      JSON.parse(storedMapping),
                    );
                    const mappedId = imageMap.get(imgSrc);
                    if (mappedId) {
                      mediaId = mappedId;
                      console.log(
                        "Found media ID from sessionStorage mapping:",
                        mediaId,
                      );
                    }
                  } catch (e) {
                    console.error(
                      "Error parsing image mapping from sessionStorage:",
                      e,
                    );
                  }
                }

                // If still no media ID, try the images array (for new blogs or thumbnail)
                if (!mediaId) {
                  console.log("Available images array:", images);

                  const matchingImage = images.find((img: any) => {
                    // Handle different image data structures
                    // Structure 1: { image: { url: "...", id: "..." } }
                    if (img?.image?.url === imgSrc) {
                      return true;
                    }
                    // Structure 2: { url: "..." }
                    if (img?.url === imgSrc) {
                      return true;
                    }
                    // Structure 3: Direct string URL
                    if (typeof img === "string" && img === imgSrc) {
                      return true;
                    }
                    return false;
                  });

                  if (matchingImage) {
                    // Extract the media ID from the matching image
                    mediaId = matchingImage?.image?.id || matchingImage?.id;
                    console.log(
                      "Found matching image from images array, media ID:",
                      mediaId,
                    );
                  } else {
                    console.warn("No matching image found for URL:", imgSrc);
                    console.warn(
                      "This will cause the URL to be saved instead of media ID",
                    );
                  }
                }
              }

              results.push({
                type: "block",
                fields: {
                  blockType: "image",
                  blockName: imgAlt || "Image",
                  image: mediaId || imgSrc, // Use media ID if available, otherwise URL
                  width: finalWidth,
                  height: finalHeight,
                  float: floatMatch ? floatMatch[1].trim() : undefined,
                  display: displayMatch ? displayMatch[1].trim() : undefined,
                  margin: marginMatch ? marginMatch[1].trim() : undefined,
                },
                format: "",
                version: 2,
              });
            } else if (/^h[1-6]$/.test(tag)) {
              const style = element.getAttribute("style") || "";
              results.push({
                children: elementChildren,
                direction: "ltr",
                format: "",
                indent: 0,
                type: tag,
                style,
                version: 1,
              });
            } else if (tag === "br") {
              // <br> inside a <p> = blank line in Quill.
              // Convert to a Lexical linebreak node so Payload stores it correctly.
              // Without this, empty paragraphs get children:[] which Payload may drop.
              results.push({
                type: "linebreak",
                version: 1,
              });
            } else if (tag === "table") {
              // Preserve the full <table> HTML as a rawHtml block so it is not
              // flattened to plain text. The table will be stored verbatim and
              // re-injected on load / render without any data loss.
              results.push({
                type: "block",
                fields: {
                  blockType: "rawHtml",
                  blockName: "table",
                  html: element.outerHTML,
                },
                format: "",
                version: 2,
              });
            } else {
              results.push(...elementChildren);
            }
          }
        });

        return results;
      };

      const bodyChildren = processNode(doc.body);

      const finalChildren: any[] = [];
      let currentTextChildren: any[] = [];

      for (const child of bodyChildren) {
        if (child.type === "text") {
          currentTextChildren.push(child);
        } else {
          if (currentTextChildren.length > 0) {
            finalChildren.push({
              children: currentTextChildren,
              direction: "ltr",
              format: "",
              indent: 0,
              type: "paragraph",
              version: 1,
            });
            currentTextChildren = [];
          }
          finalChildren.push(child);
        }
      }

      if (currentTextChildren.length > 0) {
        finalChildren.push({
          children: currentTextChildren,
          direction: "ltr",
          format: "",
          indent: 0,
          type: "paragraph",
          version: 1,
        });
      }

      return {
        root: {
          children: finalChildren,
          direction: "ltr",
          format: "",
          indent: 0,
          type: "root",
          version: 1,
        },
      };
    } catch (error) {
      console.error("Error converting HTML to Payload rich text:", error);
      return {
        root: {
          children: [],
          direction: "ltr",
          format: "",
          indent: 0,
          type: "root",
          version: 1,
        },
      };
    }
  };

  const handleSave = async () => {
    // Validate step 3 fields before saving
    if (!validateStep3()) {
      toast.error("Please fill in all required fields before saving.");
      return;
    }

    setIsLoading(true);

    // Determine if re-approval is needed based on current status
    let needsApproval = formData.needsApproval;
    let status = formData.status;

    // If editing a denied blog, we should inform user it's sent for re-approval
    // The status and needsApproval will be handled by the backend hooks
    // but we need to pass them correctly here to trigger moderation
    if (
      id &&
      (formData.status === "approved" || formData.status === "denied")
    ) {
      needsApproval = true;
      status = "pending";
    }

    await saveBlog(
      {
        ...formData,
        needsApproval: needsApproval,
        status: status,
      },
      false,
    );
    setIsLoading(false);
  };

  const handlePublish = async () => {
    // Validate step 3 fields before publishing
    if (!validateStep3()) {
      toast.error("Please fill in all required fields before publishing.");
      return;
    }

    setisPublishLoading(true);
    await saveBlog(
      { ...formData, needsApproval: true, status: formData.status },
      true,
    );
    setisPublishLoading(false);
  };

  const saveBlog = async (data, publishing) => {
    if (publishing) {
      setisPublishLoading(true);
    } else {
      setIsLoading(true);
    }

    const blogImg = data.images
      .map((item) =>
        item.image && item.image.id
          ? { image: item.image.id }
          : item.id
            ? { image: item.id }
            : null,
      )
      .filter(Boolean);

    // Merge thumbnail images and inline pasted images to act as a dictionary
    // for the rich text parser to resolve any inline image URLs back to Payload media IDs
    const dictionaryImages = [...(data.images || []), ...inlineImages];

    const richTextPayloadFormat = await htmlToPayloadRichText(
      data.richText,
      dictionaryImages,
      id,
    );

    const validateLinks = (node: any): boolean => {
      if (node.type === "link" && node.fields?.url) {
        const url = node.fields.url;

        if (
          url === "#" ||
          url === "" ||
          url === "https://" ||
          url === "http://"
        ) {
          return true;
        }

        try {
          new URL(url);
          return true;
        } catch (e) {
          console.error("Invalid URL found:", node.fields.url);
          return false;
        }
      }

      if (node.children) {
        return node.children.every(validateLinks);
      }

      return true;
    };

    if (!validateLinks(richTextPayloadFormat.root)) {
      toast.error(
        "One or more links contain invalid URLs. Please check and try again.",
      );
      if (publishing) {
        setisPublishLoading(false);
      } else {
        setIsLoading(false);
      }
      return;
    }

    const blogData = {
      ...data,
      tags: data.tags,
      richText: richTextPayloadFormat,
      images: blogImg,
      time: parseInt(data.time, 10) || 0,
      user: user.id,
      status: data.status, // Use the status passed in 'data' argument
    };

    try {
      let response;
      if (id) {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs/${id}?depth=0`,
          {
            method: "PATCH",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(blogData),
          },
        );
      } else {
        response = await fetch(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/blogs?depth=0`,
          {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(blogData),
          },
        );
      }
      if (response.ok) {
        const result = await response.json();
        const blogSlug = result?.doc?.slug;

        track(data?.needsApproval ? 'BLOG_PUBLISHED' : 'BLOG_DRAFT_SAVED', {
          blog_id: result?.doc?.id,
          blog_slug: blogSlug,
          is_update: !!id,
        });

        // Show different message based on whether re-approval was triggered
        if (id) {
          if (
            data.status === "pending" &&
            (formData.status === "approved" || formData.status === "denied")
          ) {
            toast.success("Blog Updated Successfully and Sent for Approval!");
          } else {
            toast.success("Blog Updated Successfully!");
          }
        } else {
          toast.success(
            data.needsApproval
              ? "Blog Created Successfully and Sent for Approval"
              : "Blog saved Successfully",
          );
        }

        localStorage.removeItem("blogFormData");
        localStorage.removeItem("blogFormStep");

        // Redirect to result page if publishing, otherwise go to blogs list
        if (data.needsApproval) {
          router.push(`/dashboard/blog/result?slug=${blogSlug}`);
        } else {
          router.push("/dashboard/blogs");
        }
        router.refresh();

        setFormData({
          title: "",
          content: "",
          richText: "",
          images: [],
          tags: "",
          time: "",
          needsApproval: false,
          user: null,
          status: "",
        });
      } else {
        const errorData = await response.json();
        console.error("Error saving blog:", errorData);
      }
    } catch (error) {
      console.error("Failed to save the blog:", error);
      toast.error("Failed to save the blog. Please try again.");
    } finally {
      if (publishing) {
        setisPublishLoading(false);
      } else {
        setIsLoading(false);
      }
    }
  };

  const htmlWithStyles = `<style>
  /* Quill Editor Styles - matching ReactQuill output */
  .ql-editor { line-height: 1.42; }
  .blog-preview-content { white-space: normal !important; }
  .ql-editor p, .blog-preview-content p { margin: 0 0 1.2em 0; padding: 0; line-height: 1.42; }
  .ql-editor h1, .blog-preview-content h1 { font-size: 2em; font-weight: bold; line-height: 1.2; margin: 0 0 0.8em 0; padding: 0; }
  .ql-editor h2, .blog-preview-content h2 { font-size: 1.5em; font-weight: bold; line-height: 1.2; margin: 0 0 0.8em 0; padding: 0; }
  .ql-editor h3, .blog-preview-content h3 { font-size: 1.3em; font-weight: bold; line-height: 1.2; margin: 0 0 0.8em 0; padding: 0; }
  .ql-editor h4, .blog-preview-content h4 { font-size: 1.1em; font-weight: bold; line-height: 1.2; margin: 0 0 0.8em 0; padding: 0; }
  .ql-editor h5, .blog-preview-content h5 { font-size: 1em; font-weight: bold; line-height: 1.2; margin: 0 0 0.8em 0; padding: 0; }
  .ql-editor h6, .blog-preview-content h6 { font-size: 0.9em; font-weight: bold; line-height: 1.2; margin: 0 0 0.8em 0; padding: 0; }
  .ql-editor ul, .blog-preview-content ul { list-style-type: disc; padding-left: 1.5em; margin: 0 0 1.2em 0; }
  .ql-editor ol, .blog-preview-content ol { list-style-type: decimal; padding-left: 1.5em; margin: 0 0 1.2em 0; counter-reset: list-0; }
  .ql-editor li, .blog-preview-content li { padding-left: 0; line-height: 1.42; margin-bottom: 0.3em; }
  /* Custom bullet styles — scoped for preview panel */
  .ql-editor ul[data-bullet-type], .blog-preview-content ul[data-bullet-type] { list-style: none !important; padding-left: 1.5em; }
  .ql-editor ul[data-bullet-type] > li, .blog-preview-content ul[data-bullet-type] > li { padding-left: 1.4em; position: relative; }
  .ql-editor ul[data-bullet-type] > li::before, .blog-preview-content ul[data-bullet-type] > li::before { position: absolute; left: 0; width: 1.2em; text-align: center; }
  .ql-editor ul[data-bullet-type="circle"] > li::before, .blog-preview-content ul[data-bullet-type="circle"] > li::before  { content: "○"; }
  .ql-editor ul[data-bullet-type="square"] > li::before, .blog-preview-content ul[data-bullet-type="square"] > li::before  { content: "■"; }
  .ql-editor ul[data-bullet-type="disclosure"] > li::before, .blog-preview-content ul[data-bullet-type="disclosure"] > li::before { content: "▸"; }
  .ql-editor ul[data-bullet-type="arrow"] > li::before, .blog-preview-content ul[data-bullet-type="arrow"] > li::before   { content: "→"; }
  .ql-editor ul[data-bullet-type="star"] > li::before, .blog-preview-content ul[data-bullet-type="star"] > li::before    { content: "★"; }
  .ql-editor ul[data-bullet-type="check"] > li::before, .blog-preview-content ul[data-bullet-type="check"] > li::before   { content: "✓"; }
  .ql-editor ul[data-bullet-type="cross"] > li::before, .blog-preview-content ul[data-bullet-type="cross"] > li::before   { content: "✗"; }
  .ql-editor ul[data-bullet-type="dash"] > li::before, .blog-preview-content ul[data-bullet-type="dash"] > li::before    { content: "–"; }
  .ql-editor ul[data-bullet-type="diamond"] > li::before, .blog-preview-content ul[data-bullet-type="diamond"] > li::before { content: "◆"; }
  .ql-editor ul[data-bullet-type="smiley"] > li::before, .blog-preview-content ul[data-bullet-type="smiley"] > li::before  { content: "☺"; }
  .ql-editor ul[data-bullet-type="solidarrow"] > li::before, .blog-preview-content ul[data-bullet-type="solidarrow"] > li::before { content: "➤"; }
  .ql-editor li:not(.ql-direction-rtl), .blog-preview-content li:not(.ql-direction-rtl) { padding-left: 0; }
  .ql-editor strong, .blog-preview-content strong { font-weight: bold; }
  .ql-editor em, .blog-preview-content em { font-style: italic; }
  .ql-editor u, .blog-preview-content u { text-decoration: underline; }
  .ql-editor s, .blog-preview-content s { text-decoration: line-through; }
  .ql-editor a, .blog-preview-content a { color: #06c; text-decoration: underline; cursor: pointer; }
  .ql-editor a:hover, .blog-preview-content a:hover { text-decoration: underline; }
  .ql-editor img, .blog-preview-content img { max-width: 100%; height: auto; display: block; margin: 10px 0 1.2em 0; }
  /* Floated image margins to prevent text sticking during preview */
  .ql-editor img[style*="float:left"], 
  .ql-editor img[style*="float: left"],
  .blog-preview-content img[style*="float:left"],
  .blog-preview-content img[style*="float: left"] { 
    float: left !important; 
    margin-right: 1rem !important; 
    margin-bottom: 0.5rem !important;
    margin-left: 0 !important;
    margin-top: 0.5rem !important;
  }
  .ql-editor img[style*="float:right"], 
  .ql-editor img[style*="float: right"],
  .blog-preview-content img[style*="float:right"],
  .blog-preview-content img[style*="float: right"] { 
    float: right !important; 
    margin-left: 1rem !important; 
    margin-bottom: 0.5rem !important;
    margin-right: 0 !important;
    margin-top: 0.5rem !important;
  }
  .ql-editor blockquote, .blog-preview-content blockquote { border-left: 4px solid #ccc; margin: 0 0 1.2em 0; padding-left: 16px; font-style: italic; }
  .ql-editor pre, .blog-preview-content pre { background-color: #23241f; color: #f8f8f2; padding: 10px; border-radius: 3px; margin: 0 0 1.2em 0; overflow: auto; white-space: pre-wrap; }
  .ql-editor code, .blog-preview-content code { background-color: #f0f0f0; padding: 2px 4px; border-radius: 3px; font-family: monospace; }
  .ql-editor .ql-align-center, .blog-preview-content .ql-align-center { text-align: center; }
  .ql-editor .ql-align-right, .blog-preview-content .ql-align-right { text-align: right; }
  .ql-editor .ql-align-justify, .blog-preview-content .ql-align-justify { text-align: justify; }
  /* Ensure proper spacing between blocks */
  .ql-editor > *, .blog-preview-content > * { margin-bottom: 1.2em; margin-top: 0; }
  /* Table styles */
  .ql-editor table, .blog-preview-content table { border-collapse: collapse; width: 100%; margin: 15px 0 1.2em 0; border: 1px solid #444; }
  .ql-editor th, .ql-editor td, .blog-preview-content th, .blog-preview-content td { border: 1px solid #444; padding: 8px 12px; text-align: left; }
  .ql-editor th, .blog-preview-content th { background-color: #1e1b2e; font-weight: bold; }
</style>${formData.richText}`;

  const confirmDelete = () => {
    localStorage.removeItem("blogFormData");
    localStorage.removeItem("blogFormStep");
    if (typeof window !== "undefined") {
      if (window.history.length > 1) {
        router.back();
      } else {
        router.push("/dashboard/blogs");
      }
    }
  };

  const closeModal = () => setIsModalOpen(false);

  // Before hydration (and in the server HTML) show the form's layout as a
  // skeleton rather than an empty page.
  if (!isClient) return <BlogCreateRouteSkeleton />;
  return (
    <>
      {/* Solid background mask for TopHeader to prevent scrolling text from showing above or below the glass effect.
          Using -mb avoids pushing the TopHeader down, and leaves TopHeader's natural stickiness intact. */}
      <div className="sticky top-0 z-30 w-full h-[80px] bg-dash pointer-events-none" />
      <div className="-mb-[80px]" />
      <TopHeader user={user} title="Create Blog" buttonName="Blogs" />

      <div className="bg-dash-foreground max-4 md:m-6 rounded-lg py-2 mt-4">
        <StepNavigation step={step} totalSteps={totalSteps} />

        {/* Navigation buttons: these now scroll away naturally with the page */}
        <div className="border-b border-[hsl(var(--border))] py-2 px-4 shadow-sm bg-dash-foreground/50 rounded-t-lg">
          <div className="flex items-center space-x-2 w-full justify-between">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsModalOpen(true)}
                className="py-2 px-3 rounded-md text-sm font-medium focus:outline-none border border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--secondary-foreground))] transition-colors"
              >
                Cancel
              </button>
              {step > 1 && (
                <button
                  onClick={prevStep}
                  className="py-2 px-3 rounded-md text-sm font-medium focus:outline-none border border-[hsl(var(--border))] bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--secondary-foreground))] transition-colors"
                >
                  Previous
                </button>
              )}
            </div>
            <div className="flex items-center space-x-2">
              {step < totalSteps ? (
                <button
                  onClick={() => {
                    if (step === 1 && validateStep1()) {
                      nextStep();
                    } else if (step === 2 && validateStep2()) {
                      nextStep();
                    }
                  }}
                  className="py-2 px-3 rounded-md text-sm font-medium focus:outline-none border border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--secondary-foreground))] transition-colors"
                >
                  Save & Next
                </button>
              ) : (
                <div className="flex gap-2">
                  <button
                    onClick={handleSave}
                    className="py-2 px-3 rounded-md text-sm font-medium focus:outline-none border border-[hsl(var(--primary))] bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--secondary-foreground))] transition-colors"
                    disabled={isLoading || isPublishLoading}
                  >
                    {isLoading
                      ? id
                        ? "Updating..."
                        : "Saving..."
                      : id
                        ? "Update"
                        : "Save"}
                  </button>
                  {!formData.needsApproval && (
                    <button
                      onClick={handlePublish}
                      className="py-2 px-3 rounded-md text-white text-sm font-medium focus:outline-none bg-green-600 hover:bg-green-700 border border-green-600 transition-colors"
                      disabled={isPublishLoading || isLoading}
                    >
                      {isPublishLoading ? "Publishing..." : "Publish"}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="md:flex mt-6 relative items-start">
          {/* Left Panel */}
          <div
            className={`md:w-1/2 px-4 md:px-6 ${step === 2 ? "md:sticky md:top-[76px] md:self-start" : ""}`}
          >
            {step === 1 && (
              <div>
                <div className="mb-5">
                  <input
                    ref={mdFileInputRef}
                    type="file"
                    accept=".md"
                    className="hidden"
                    onChange={handleMdFileUpload}
                  />
                  <button
                    type="button"
                    onClick={() => mdFileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-indigo-500 text-indigo-400 hover:bg-indigo-500/10 text-sm font-medium transition-colors w-full justify-center"
                  >
                    <Upload size={15} />
                    Import from .md file
                  </button>
                  <p className="text-xs text-gray-500 mt-1 text-center">
                    Title, description, and content will be auto-filled from the file.
                  </p>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-card-foreground">
                    Blog Title <span className="text-red-500">*</span> :
                  </label>
                  <Input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    placeholder="Enter blog title"
                    required
                    className="w-full p-3 border border-gray-300 rounded-lg bg-dash text-white focus:outline-none"
                  />
                  {error && (
                    <p className="mt-2 text-sm text-red-400">{error}</p>
                  )}
                  <p className="text-sm text-gray-400 mt-1 ms-1">
                    Please enter the blog title.
                  </p>
                </div>
                <div className="mb-4">
                  <label className="block text-sm font-medium mb-1 text-card-foreground">
                    Blog Description <span className="text-red-500">*</span> :
                  </label>
                  <Textarea
                    value={formData.content}
                    onChange={(e) =>
                      handleInputChange("content", e.target.value)
                    }
                    placeholder="Enter description"
                    className=" text-white bg-dash border-indigo-500 focus:outline-none focus:ring-2 focus:ring-purple-400 scrollbar-hide"
                    style={{ overflow: "auto", resize: "none" }}
                    rows={5}
                    cols={50}
                  />
                  <p className="text-sm text-gray-400 mt-1 ms-1">
                    Please enter the blog description.
                  </p>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                {isEditorFullScreen ? (
                  createPortal(
                    <div className="fixed inset-0 z-[9999] bg-[#0f0b1b] p-6 flex flex-col overflow-hidden">
                      <div className="flex justify-between items-center mb-2">
                        <label className="block text-sm font-medium text-card-foreground">
                          Blog Content <span className="text-red-500">*</span> :
                        </label>
                        <button
                          type="button"
                          onClick={toggleEditorFullScreen}
                          className="p-2 rounded-md hover:bg-slate-700 transition-colors text-white"
                          aria-label="Exit full screen"
                          title="Exit full screen"
                        >
                          <Minimize2 size={18} />
                        </button>
                      </div>

                      <div
                        id={TOOLBAR_FULLSCREEN_ID}
                        className="ql-toolbar ql-snow gap-1 lg:gap-3"
                        onMouseDown={(e) => {
                          const tag = (e.target as HTMLElement).tagName;
                          if (tag !== "INPUT" && tag !== "TEXTAREA") {
                            e.preventDefault();
                          }
                        }}
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          padding: "4px 10px",
                          background: "transparent",
                          border: "1px solid #ccc",
                          borderBottom: "none",
                          borderTopLeftRadius: "0.5rem",
                          borderTopRightRadius: "0.5rem",
                        }}
                      >
                        <select
                          className="ql-font border border-[#444] rounded px-1"
                          defaultValue=""
                          onChange={(e) => {
                            const container =
                              quillFullscreenContainerRef.current;
                            const qlContainer = container?.querySelector(
                              ".ql-container",
                            ) as any;
                            const quill = qlContainer?.__quill;
                            if (quill)
                              quill.format("font", e.target.value || false);
                          }}
                        >
                          <option value="Aptos">Aptos</option>
                          <option value="Arial">Arial</option>
                          <option value="Georgia">Georgia</option>
                          <option value="Times New Roman">
                            Times New Roman
                          </option>
                          <option value="Verdana">Verdana</option>
                          <option value="Open Sans">Open Sans</option>
                          <option value="Roboto">Roboto</option>
                          <option value="Montserrat">Montserrat</option>
                          <option value="Nunito">Nunito</option>
                          <option value="DM Sans">DM Sans</option>
                          <option value="Merriweather">Merriweather</option>
                          <option value="EB Garamond">Garamond</option>
                          <option value="Playfair Display">
                            Playfair Display
                          </option>
                          <option value="Cormorant">Cormorant</option>
                          <option value="Cinzel">Cinzel</option>
                          <option value="Pacifico">Pacifico</option>
                          <option value="Dancing Script">Dancing Script</option>
                          <option value="Great Vibes">Great Vibes</option>
                          <option value="Lobster">Lobster</option>
                          <option value="Raleway">Raleway</option>
                          <option value="Poppins">Poppins</option>
                          <option value="Bebas Neue">Bebas Neue</option>
                          <option value="Anton">Anton</option>
                          <option value="Abril Fatface">Abril Fatface</option>
                          <option value="">Normal</option>
                        </select>
                        <select
                          className="ql-header border border-[#444] rounded px-1"
                          defaultValue=""
                          onChange={(e) => e.persist()}
                        >
                          <option value="1">H1</option>
                          <option value="2">H2</option>
                          <option value="3">H3</option>
                          <option value="4">H4</option>
                          <option value="5">H5</option>
                          <option value="6">H6</option>
                          <option value="">Normal</option>
                        </select>
                        <select
                          className="ql-align"
                          defaultValue=""
                          onChange={(e) => {
                            const container =
                              quillFullscreenContainerRef.current;
                            const qlContainer = container?.querySelector(
                              ".ql-container",
                            ) as any;
                            const quill = qlContainer?.__quill;
                            if (quill)
                              quill.format("align", e.target.value || false);
                          }}
                        >
                          <option value=""></option>
                          <option value="center"></option>
                          <option value="right"></option>
                          <option value="justify"></option>
                        </select>

                        <button
                          className="ql-list min-h-0"
                          value="ordered"
                          type="button"
                        />
                        <button
                          className="ql-list min-h-0"
                          value="bullet"
                          type="button"
                        />
                        <button
                          className="ql-indent min-h-0"
                          value="-1"
                          type="button"
                        />
                        <button
                          className="ql-indent min-h-0"
                          value="+1"
                          type="button"
                        />
                        <QuillBulletPicker
                          containerRef={quillFullscreenContainerRef}
                        />

                        <button
                          className="ql-bold min-h-0 ms-2"
                          type="button"
                        />
                        <button className="ql-italic min-h-0" type="button" />
                        <button
                          className="ql-underline min-h-0"
                          type="button"
                        />
                        <button className="ql-strike min-h-0" type="button" />
                        <button className="ql-blockquote min-h-0" type="button" />
                        <button className="ql-code min-h-0" type="button" />
                        <button className="ql-code-block min-h-0" type="button" />
                        <QuillColorPicker
                          type="color"
                          icon={
                            <span style={{ fontWeight: 700, fontSize: 13 }}>
                              A
                            </span>
                          }
                          containerRef={quillFullscreenContainerRef}
                        />
                        <QuillColorPicker
                          type="background"
                          icon={
                            <span
                              style={{
                                fontWeight: 700,
                                fontSize: 13,
                                background: "linear-gradient(90deg,#ff6,#6ff)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                              }}
                            >
                              A
                            </span>
                          }
                          containerRef={quillFullscreenContainerRef}
                        />
                        <button className="ql-link !min-h-0" type="button" />
                        <button className="ql-image !min-h-0" type="button" />
                        <button className="ql-clean !min-h-0" type="button" />
                      </div>
                      <div
                        ref={quillFullscreenContainerRef}
                        onPasteCapture={handleQuillPaste}
                        className="flex-grow w-full flex flex-col"
                      >
                        <ReactQuill
                          key="fullscreen-quill"
                          theme="snow"
                          value={formData.richText}
                          onChange={(value) =>
                            handleInputChange("richText", value)
                          }
                          scrollingContainer="#dashboard-scroll-container"
                          placeholder="Enter blog content."
                          className="text-white rounded-lg flex-grow flex flex-col"
                          style={{
                            height: "calc(100vh - 200px)",
                            marginBottom: "0px",
                          }}
                          modules={modulesFullscreen}
                          formats={formats}
                        />
                      </div>
                    </div>,
                    document.body,
                  )
                ) : (
                  <div className="mb-4 relative">
                    <div className="z-20">
                      <div className="flex justify-between items-center pb-2">
                        <label className="block text-sm font-medium text-[hsl(var(--card-foreground))]">
                          Blog Content <span className="text-red-500">*</span> :
                        </label>
                        <button
                          type="button"
                          onClick={toggleEditorFullScreen}
                          className="p-2 rounded-md hover:bg-slate-700 transition-colors"
                          aria-label="Enter full screen"
                          title="Enter full screen"
                        >
                          <Maximize2 size={18} />
                        </button>
                      </div>

                      <div
                        id={TOOLBAR_ID}
                        className="ql-toolbar ql-snow gap-1 lg:gap-3"
                        onMouseDown={(e) => {
                          const tag = (e.target as HTMLElement).tagName;
                          if (tag !== "INPUT" && tag !== "TEXTAREA") {
                            e.preventDefault();
                          }
                        }}
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          padding: "4px 10px",
                          background: "transparent",
                          border: "1px solid #ccc",
                          borderBottom: "none",
                          // borderTopLeftRadius: "0.5rem",
                          // borderTopRightRadius: "0.5rem",
                        }}
                      >
                        <select
                          className="ql-font border border-[#444] rounded px-1"
                          defaultValue=""
                          onChange={(e) => {
                            const container = quillContainerRef.current;
                            const qlContainer = container?.querySelector(
                              ".ql-container",
                            ) as any;
                            const quill = qlContainer?.__quill;
                            if (quill)
                              quill.format("font", e.target.value || false);
                          }}
                        >
                          <option value="Aptos">Aptos</option>
                          <option value="Arial">Arial</option>
                          <option value="Georgia">Georgia</option>
                          <option value="Times New Roman">
                            Times New Roman
                          </option>
                          <option value="Verdana">Verdana</option>
                          <option value="Open Sans">Open Sans</option>
                          <option value="Roboto">Roboto</option>
                          <option value="Montserrat">Montserrat</option>
                          <option value="Nunito">Nunito</option>
                          <option value="DM Sans">DM Sans</option>
                          <option value="Merriweather">Merriweather</option>
                          <option value="EB Garamond">Garamond</option>
                          <option value="Playfair Display">
                            Playfair Display
                          </option>
                          <option value="Cormorant">Cormorant</option>
                          <option value="Cinzel">Cinzel</option>
                          <option value="Pacifico">Pacifico</option>
                          <option value="Dancing Script">Dancing Script</option>
                          <option value="Great Vibes">Great Vibes</option>
                          <option value="Lobster">Lobster</option>
                          <option value="Raleway">Raleway</option>
                          <option value="Poppins">Poppins</option>
                          <option value="Bebas Neue">Bebas Neue</option>
                          <option value="Anton">Anton</option>
                          <option value="Abril Fatface">Abril Fatface</option>
                          <option value="">Normal</option>
                        </select>
                        <select
                          className="ql-header border border-[#444] rounded px-1"
                          defaultValue=""
                          onChange={(e) => e.persist()}
                        >
                          <option value="1">H1</option>
                          <option value="2">H2</option>
                          <option value="3">H3</option>
                          <option value="4">H4</option>
                          <option value="5">H5</option>
                          <option value="6">H6</option>
                          <option value="">Normal</option>
                        </select>
                        <select
                          className="ql-align"
                          defaultValue=""
                          onChange={(e) => {
                            const container = quillContainerRef.current;
                            const qlContainer = container?.querySelector(
                              ".ql-container",
                            ) as any;
                            const quill = qlContainer?.__quill;
                            if (quill)
                              quill.format("align", e.target.value || false);
                          }}
                        >
                          <option value=""></option>
                          <option value="center"></option>
                          <option value="right"></option>
                          <option value="justify"></option>
                        </select>

                        <button
                          className="ql-list min-h-0"
                          value="ordered"
                          type="button"
                        />
                        <button
                          className="ql-list min-h-0"
                          value="bullet"
                          type="button"
                        />
                        <button
                          className="ql-indent min-h-0"
                          value="-1"
                          type="button"
                        />
                        <button
                          className="ql-indent min-h-0"
                          value="+1"
                          type="button"
                        />
                        <QuillBulletPicker containerRef={quillContainerRef} />

                        <button
                          className="ql-bold min-h-0 ms-2"
                          type="button"
                        />
                        <button className="ql-italic min-h-0" type="button" />
                        <button
                          className="ql-underline min-h-0"
                          type="button"
                        />
                        <button className="ql-strike min-h-0" type="button" />
                        <button className="ql-blockquote min-h-0" type="button" />
                        <button className="ql-code min-h-0" type="button" />
                        <button className="ql-code-block min-h-0" type="button" />
                        <QuillColorPicker
                          type="color"
                          icon={
                            <span style={{ fontWeight: 700, fontSize: 13 }}>
                              A
                            </span>
                          }
                          containerRef={quillContainerRef}
                        />
                        <QuillColorPicker
                          type="background"
                          icon={
                            <span
                              style={{
                                fontWeight: 700,
                                fontSize: 13,
                                background: "linear-gradient(90deg,#ff6,#6ff)",
                                WebkitBackgroundClip: "text",
                                WebkitTextFillColor: "transparent",
                              }}
                            >
                              A
                            </span>
                          }
                          containerRef={quillContainerRef}
                        />
                        <button className="ql-link min-h-0" type="button" />
                        <button className="ql-image min-h-0" type="button" />
                        <button className="ql-clean min-h-0" type="button" />
                      </div>
                    </div>{" "}
                    {/* end sticky wrapper */}
                    <div
                      ref={quillContainerRef}
                      onPasteCapture={handleQuillPaste}
                      className="w-full h-full"
                    >
                      <ReactQuill
                        key="normal-quill"
                        theme="snow"
                        value={formData.richText}
                        onChange={(value) =>
                          handleInputChange("richText", value)
                        }
                        placeholder="Enter blog content."
                        className="shadow-md bg-transparent no-scrollbar"
                        style={{
                          height: "460px",
                          overflowY: "auto",
                        }}
                        modules={modules}
                        formats={formats}
                      />
                    </div>
                    <p className="text-sm text-gray-400 mt-1 ms-1">
                      Please write the blog here.
                    </p>
                  </div>
                )}
              </div>
            )}

            {step === 3 && (
              <div>
                <div className="">
                  <div className="mb-5">
                    <label
                      htmlFor="image"
                      className="block text-card-foreground text-sm font-medium mb-1"
                    >
                      Add a Blog Banner Image{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <p className="text-xs text-muted-foreground mb-1">
                      16:9 landscape recommended (e.g. 1280×720) for the best fit.
                    </p>
                    <Input
                      type="text"
                      className="cursor-pointer w-full mx-auto border p-2 text-white border-gray-300 rounded-lg bg-dash focus:outline-none focus:ring-2 focus:ring-purple-400"
                      value={
                        formData?.images[0]
                          ? formData?.images[0]?.filename
                            ? formData?.images[0]?.filename
                            : formData?.images[0]?.image?.filename
                          : "Click here to upload a image"
                      }
                      readOnly
                      onClick={() => fileInputRef.current?.click()}
                    />
                    <Input
                      type="file"
                      id="image"
                      accept="image/*"
                      ref={fileInputRef}
                      multiple
                      onChange={handleFileChange}
                      className="hidden w-full border border-gray-300 rounded-lg bg-dash text-white focus:outline-none focus:ring-2 focus:ring-purple-400"
                    />
                    {error && (
                      <p className="mt-2 text-sm text-red-400">{error}</p>
                    )}
                    <div className="flex flex-col-reverse md:flex-row items-start md:items-center mt-1">
                      <p className="text-sm text-gray-400">
                        Please upload thumbnail image for the blog.
                      </p>
                      <div className="flex items-center space-x-2 ms-2 whitespace-pre-wrap">
                        {loading && (
                          <span className="loader border-2 border-t-indigo-500 border-gray-300 rounded-full w-5 h-5 animate-spin"></span>
                        )}
                        {imageUpload && formData.images.length > 0 && (
                          <span className="text-green-500 font-medium">
                            ✅ Image uploaded!
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <label
                  htmlFor=""
                  className="block text-sm text-card-foreground  font-medium mt-10 mb-1"
                >
                  Choose a tag <span className="text-red-500">*</span>
                </label>
                <div className="flex flex-wrap gap-3">
                  {tagOptions.map((option, index) => (
                    <div
                      key={index}
                      className={`cursor-pointer px-4 py-2 rounded-full border transition-colors ${
                        formData.tags === option.value
                          ? "bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] border-[hsl(var(--primary))]"
                          : "bg-[hsl(var(--muted))] text-[hsl(var(--muted-foreground))] border-[hsl(var(--border))] hover:bg-[hsl(var(--secondary))] hover:text-[hsl(var(--secondary-foreground))]"
                      }`}
                      onClick={() => handleTagClick(option.value)}
                    >
                      {option.label}
                    </div>
                  ))}
                </div>
                {tagError && (
                  <p className="mt-2 text-sm text-red-400">{tagError}</p>
                )}
                <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1 ms-1 whitespace-pre-wrap">
                  Please select a tag that is best suitable for the blog for
                  better user understanding.
                </p>

                <div className="mt-10 mb-6">
                  <label className="block text-sm text-card-foreground font-medium mb-1">
                    Reading Time (in minutes){" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={formData.time}
                    onChange={(e) => handleInputChange("time", e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e") e.preventDefault();
                    }}
                    className="w-full border border-gray-300 rounded-lg bg-dash text-white focus:outline-none"
                    placeholder="Enter total minutes"
                  />

                  {timeError && (
                    <p className="mt-2 text-sm text-red-400">{timeError}</p>
                  )}
                  <p className="text-sm text-gray-400 mt-1 ms-1">
                    Please mention reading time for the blog.
                  </p>
                </div>
              </div>
            )}
          </div>
          {/* Right Panel */}
          <div
            className={`md:w-1/2 px-4 max-sm:py-4 break-words whitespace-pre-wrap md:p-6 border-l md:border-indigo-400 transition-all duration-1000 ${
              isBlurred ? "shadow-2xl blur-md" : "shadow-2xl blur-none"
            }`}
          >
            <div className="overflow-hidden max-w-2xl w-full">
              <div className="bg-dash-foreground">
                <div className="flex justify-between">
                  <p className="text-sm text-card-foreground">
                    Reading Time:{" "}
                    <span className="text-white">{formatTime()}</span>
                  </p>
                  <p className="text-sm font-medium text-card-foreground">
                    Tags:{" "}
                    <span className="text-white">
                      {formData.tags ? formData.tags : "No tags"}
                    </span>
                  </p>
                </div>
                <h2 className="text-3xl font-extrabold text-white mt-2">
                  {formData.title || "Blog Title"}
                </h2>
                <p className="font-semibold text-white mt-2 break-words whitespace-pre-wrap w-full ">
                  {formData.content || "Blog Content"}
                </p>
              </div>

              <div className="w-full overflow-hidden">
                <div className="mb-6">
                  {formData.images.length > 0 ? (
                    <div className="mt-2">
                      <p className="text-sm text-gray-200">Image Previews:</p>
                      <div className="flex flex-wrap gap-3 mt-2">
                        {formData.images.map((image, index) => {
                          // Helper function to get proper image URL
                          const getImageSrc = () => {
                            // If image has nested image.url property
                            if (image?.image?.url) {
                              return image.image.url;
                            }
                            // If image has direct url property
                            if (image?.url) {
                              return image.url;
                            }
                            // If image.image is a string (media ID)
                            if (typeof image?.image === "string") {
                              // Check if it's already a URL
                              if (
                                image.image.startsWith("http://") ||
                                image.image.startsWith("https://") ||
                                image.image.startsWith("/")
                              ) {
                                return image.image;
                              }
                              // Otherwise, construct the media URL
                              return `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media/file/${image.image}`;
                            }
                            // If image itself is a string (media ID)
                            if (typeof image === "string") {
                              // Check if it's already a URL
                              if (
                                image.startsWith("http://") ||
                                image.startsWith("https://") ||
                                image.startsWith("/")
                              ) {
                                return image;
                              }
                              // Otherwise, construct the media URL
                              return `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media/file/${image}`;
                            }
                            // Fallback to placeholder
                            return "https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/placeholder-09.webp";
                          };

                          return (
                            <Image
                              key={index}
                              src={getImageSrc()}
                              alt={"Blog image"}
                              className="w-full object-cover rounded-lg"
                              width={500}
                              height={300}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <Image
                      src="https://pub-9991e1a416ba46d0a4bef06e046435a1.r2.dev/Group%2048095914.webp"
                      alt="Placeholder"
                      className="h-96 mx-auto mt-4 rounded-lg"
                      width={400}
                      height={384}
                    />
                  )}
                </div>
              </div>
              <div>
                <div className="flex justify-between items-center mb-4">
                  <p className="text-md font-semibold">Content:</p>

                  <span className="text-md font-semibold">
                    Status: {formData.status}
                  </span>
                </div>
                <div
                  className="blog-preview-content text-white break-words whitespace-pre-wrap w-full overflow-auto"
                  dangerouslySetInnerHTML={{
                    __html: htmlWithStyles || "No content available yet.",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
      <ConfirmationModal
        component="blogForm"
        isOpen={isModalOpen}
        onConfirm={confirmDelete}
        onCancel={closeModal}
        title="Confirm Cancel"
        message={`Are you sure want to cancel?`}
      />
      <style jsx global>{`
        /* Spacing and formats for Quill editor */
        .ql-editor p {
          margin: 0 0 1.2em 0 !important;
          line-height: 1.42;
        }
        .ql-editor h1 { font-size: 2em !important; font-weight: bold !important; margin: 0 0 0.8em 0 !important; }
        .ql-editor h2 { font-size: 1.5em !important; font-weight: bold !important; margin: 0 0 0.8em 0 !important; }
        .ql-editor h3 { font-size: 1.3em !important; font-weight: bold !important; margin: 0 0 0.8em 0 !important; }
        .ql-editor h4 { font-size: 1.1em !important; font-weight: bold !important; margin: 0 0 0.8em 0 !important; }
        .ql-editor h5 { font-size: 1.0em !important; font-weight: bold !important; margin: 0 0 0.8em 0 !important; }
        .ql-editor h6 { font-size: 0.9em !important; font-weight: bold !important; margin: 0 0 0.8em 0 !important; }
        .ql-editor blockquote { border-left: 4px solid #ccc !important; margin: 0 0 1.2em 0 !important; padding-left: 16px !important; font-style: italic !important; }
        .ql-editor pre { background-color: #23241f !important; color: #f8f8f2 !important; padding: 10px !important; border-radius: 3px !important; margin: 0 0 1.2em 0 !important; overflow: auto !important; white-space: pre-wrap !important; }
        .ql-editor code { background-color: #f0f0f0 !important; padding: 2px 4px !important; border-radius: 3px !important; font-family: monospace !important; }
        .ql-editor table { border-collapse: collapse !important; width: 100% !important; margin: 15px 0 1.2em 0 !important; border: 1px solid #444 !important; }
        .ql-editor th, .ql-editor td { border: 1px solid #444 !important; padding: 8px 12px !important; text-align: left !important; }
        .ql-editor th { background-color: #1e1b2e !important; font-weight: bold !important; }

        /* Hide scrollbars for editor while preserving scroll functionality */
        .no-scrollbar::-webkit-scrollbar,
        .ql-snow .ql-editor::-webkit-scrollbar,
        .ql-snow .ql-container::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar,
        .ql-snow .ql-editor,
        .ql-snow .ql-container {
          -ms-overflow-style: none; /* IE and Edge */
          scrollbar-width: none; /* Firefox */
        }
        .ql-snow .ql-picker.ql-font {
          width: 150px !important;
        }
        .ql-snow .ql-picker {
          color: #e2e8f0;
          height: 24px;
        }
        .ql-snow .ql-stroke {
          stroke: #e2e8f0;
        }
        .ql-snow .ql-fill,
        .ql-snow .ql-stroke.ql-fill {
          fill: #e2e8f0;
        }
        /* Style Quill svgs on hover to match theme */
        .ql-snow .ql-toolbar button:hover .ql-stroke,
        .ql-snow .ql-toolbar button:focus .ql-stroke,
        .ql-snow .ql-toolbar button.ql-active .ql-stroke,
        .ql-snow .ql-toolbar .ql-picker-label:hover .ql-stroke,
        .ql-snow .ql-toolbar .ql-picker-label.ql-active .ql-stroke {
          stroke: hsl(var(--primary)) !important;
        }
        .ql-snow .ql-toolbar button:hover .ql-fill,
        .ql-snow .ql-toolbar button:focus .ql-fill,
        .ql-snow .ql-toolbar button.ql-active .ql-fill,
        .ql-snow .ql-toolbar .ql-picker-label:hover .ql-fill,
        .ql-snow .ql-toolbar .ql-picker-label.ql-active .ql-fill {
          fill: hsl(var(--primary)) !important;
        }
        .ql-snow .ql-picker.ql-font .ql-picker-options {
          max-height: 250px;
          overflow-y: auto;
        }
        .ql-snow .ql-picker.ql-font .ql-picker-options::-webkit-scrollbar {
          width: 6px;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-options::-webkit-scrollbar-track {
          background: #1e293b;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-options::-webkit-scrollbar-thumb {
          background: #475569;
          border-radius: 4px;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-options::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
        .ql-snow .ql-picker.ql-font .ql-picker-label {
          padding-left: 8px;
          padding-right: 24px;
          display: block;
          width: 100%;
        }
        .ql-snow .ql-picker.ql-font .ql-picker-label::before {
          display: block;
          width: 100%;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
        .ql-snow .ql-picker.ql-font .ql-picker-item.ql-selected {
          background-color: hsla(var(--primary) / 0.15);
          border-radius: 4px;
        }
        .ql-snow .ql-picker.ql-font .ql-picker-item.ql-selected::before {
          color: hsl(var(--primary)) !important;
          font-weight: 700;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Arial"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Arial"]::before {
          content: "Arial";
          font-family: "Arial", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Aptos"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Aptos"]::before {
          content: "Aptos (Body)";
          font-family: "Aptos", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Georgia"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Georgia"]::before {
          content: "Georgia";
          font-family: "Georgia", serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Times New Roman"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Times New Roman"]::before {
          content: "Times New Roman";
          font-family: "Times New Roman", serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Verdana"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Verdana"]::before {
          content: "Verdana";
          font-family: "Verdana", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Open Sans"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Open Sans"]::before {
          content: "Open Sans";
          font-family: "Open Sans", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Roboto"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Roboto"]::before {
          content: "Roboto";
          font-family: "Roboto", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Montserrat"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Montserrat"]::before {
          content: "Montserrat";
          font-family: "Montserrat", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Nunito"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Nunito"]::before {
          content: "Nunito";
          font-family: "Nunito", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="DM Sans"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="DM Sans"]::before {
          content: "DM Sans";
          font-family: "DM Sans", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Merriweather"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Merriweather"]::before {
          content: "Merriweather";
          font-family: "Merriweather", serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="EB Garamond"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="EB Garamond"]::before {
          content: "Garamond";
          font-family: "EB Garamond", serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Playfair Display"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Playfair Display"]::before {
          content: "Playfair Display";
          font-family: "Playfair Display", serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Cormorant"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Cormorant"]::before {
          content: "Cormorant";
          font-family: "Cormorant", serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Cinzel"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Cinzel"]::before {
          content: "Cinzel";
          font-family: "Cinzel", serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Pacifico"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Pacifico"]::before {
          content: "Pacifico";
          font-family: "Pacifico", cursive;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Dancing Script"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Dancing Script"]::before {
          content: "Dancing Script";
          font-family: "Dancing Script", cursive;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Great Vibes"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Great Vibes"]::before {
          content: "Great Vibes";
          font-family: "Great Vibes", cursive;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Lobster"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Lobster"]::before {
          content: "Lobster";
          font-family: "Lobster", cursive;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Raleway"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Raleway"]::before {
          content: "Raleway";
          font-family: "Raleway", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Poppins"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Poppins"]::before {
          content: "Poppins";
          font-family: "Poppins", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Bebas Neue"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Bebas Neue"]::before {
          content: "Bebas Neue";
          font-family: "Bebas Neue", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Anton"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Anton"]::before {
          content: "Anton";
          font-family: "Anton", sans-serif;
        }
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-label[data-value="Abril Fatface"]::before,
        .ql-snow
          .ql-picker.ql-font
          .ql-picker-item[data-value="Abril Fatface"]::before {
          content: "Abril Fatface";
          font-family: "Abril Fatface", serif;
        }
        .ql-snow .ql-picker.ql-font .ql-picker-label::before,
        .ql-snow .ql-picker.ql-font .ql-picker-item::before {
          content: "Normal";
          font-family: "Inter", sans-serif;
        }

        /* Apply font-family when Quill sets the ql-font-* class on text */
        .ql-font-arial {
          font-family: "Arial", sans-serif;
        }
        .ql-font-aptos {
          font-family: "Aptos", sans-serif;
        }
        .ql-font-georgia {
          font-family: "Georgia", serif;
        }
        .ql-font-times-new-roman {
          font-family: "Times New Roman", serif;
        }
        .ql-font-verdana {
          font-family: "Verdana", sans-serif;
        }

        /* Custom bullet styles:
           Quill v1 draws its own bullet via ::before (content: bullet char).
           We override that content using a data-bullet-type attribute on <ul>.
           Only the ::before content changes — no second marker appears.
        */
        .ql-editor ul[data-bullet-type="circle"] > li::before {
          content: "○";
        }
        .ql-editor ul[data-bullet-type="square"] > li::before {
          content: "■";
        }
        .ql-editor ul[data-bullet-type="disclosure"] > li::before {
          content: "▸";
        }
        .ql-editor ul[data-bullet-type="arrow"] > li::before {
          content: "→";
        }
        .ql-editor ul[data-bullet-type="star"] > li::before {
          content: "★";
        }
        .ql-editor ul[data-bullet-type="check"] > li::before {
          content: "✓";
        }
        .ql-editor ul[data-bullet-type="cross"] > li::before {
          content: "✗";
        }
        .ql-editor ul[data-bullet-type="dash"] > li::before {
          content: "–";
        }
        .ql-editor ul[data-bullet-type="diamond"] > li::before {
          content: "◆";
        }
        .ql-editor ul[data-bullet-type="smiley"] > li::before {
          content: "☺";
        }
        .ql-editor ul[data-bullet-type="solidarrow"] > li::before {
          content: "➤";
        }
      `}</style>
    </>
  );
};

export default BlogMultiStepForm;
