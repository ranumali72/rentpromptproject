"use client";
import { useEffect, useRef, useState, useMemo } from "react";
import { Textarea } from "../ui/textarea";
import { Input } from "../ui/input";
import Select from "react-select";
import Image from "next/image";
import { toast } from "sonner";
import { motion } from "framer-motion";
import axios from "axios";
import dynamic from "next/dynamic";

const ReactQuill = dynamic(
  async () => {
    await import("react-quill/dist/quill.snow.css");
    const ReactQuillModule = await import("react-quill");
    if (typeof window !== "undefined") {
      const Quill = ReactQuillModule.default.Quill;
      if (Quill) {
        try {
          const ImageResize = (await import("quill-resize-image")).default;
          Quill.register("modules/imageResize", ImageResize);
        } catch (error) {
          console.error(error);
        }
        try {
          const Parchment = Quill.import("parchment");
          // Quill 1.x bundles Parchment 1.x (Attributor.Style); Parchment 2 renamed it StyleAttributor.
          const StyleAttr = Parchment.StyleAttributor || Parchment.Attributor.Style;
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

          const FloatStyle = new StyleAttr("float", "float", {
            scope: Parchment.Scope.INLINE,
            whitelist: ["left", "right", "none"],
          });
          const DisplayStyle = new StyleAttr(
            "display",
            "display",
            {
              scope: Parchment.Scope.INLINE,
              whitelist: ["inline", "inline-block", "block"],
            },
          );
          const MarginStyle = new StyleAttr(
            "margin",
            "margin",
            { scope: Parchment.Scope.INLINE },
          );
          const WidthStyle = new StyleAttr("width", "width", {
            scope: Parchment.Scope.INLINE,
          });
          const HeightStyle = new StyleAttr(
            "height",
            "height",
            { scope: Parchment.Scope.INLINE },
          );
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
        } catch (error) {
          console.error(error);
        }
      }
    }
    return ReactQuillModule;
  },
  { ssr: false },
);

import {
  handleRemoveFile,
  handleUploadFile,
} from "@/app/utils/fileuploadhelper";
import {
  X,
  UploadCloud,
  ImageIcon,
  FileCode2,
  CheckCircle2,
  Type,
  Settings2,
  PackageOpen,
  Coins,
  Paintbrush,
  ChevronLeft,
  Plus,
  BookOpen,
  Lightbulb,
  Sparkles,
  ShieldCheck,
  ListChecks,
  Target,
} from "lucide-react";

const listingCategoryOptions = [
  { value: "bundle", label: "Bundle" },
  { value: "course or guide", label: "Course or Guide" },
  { value: "e-book", label: "E-book" },
  { value: "code", label: "Code (Agents, Workflows)" },
  { value: "dataset", label: "Dataset" },
  { value: "other digital products", label: "Other Digital Products" },
];

const bundleTypeOptions = [
  { value: "prompts", label: "Prompts" },
  { value: "images", label: "Images" },
  { value: "videos", label: "Videos" },
  { value: "audios", label: "Audios" },
  { value: "3d", label: "3D" },
];

const promptTypeOptions = [
  { value: "text", label: "Text" },
  { value: "image", label: "Image" },
  { value: "audio", label: "Audio" },
  { value: "video", label: "Video" },
  { value: "3d", label: "3D" },
  { value: "code", label: "Code" },
];

export const Step2 = ({
  prevStep,
  formData,
  setFormData,
  errors,
  setErrors,
  isEditing,
}) => {
  const textareaRef = useRef(null);

  const quillModules = useMemo(
    () => ({
      toolbar: {
        container: "#product-editor-toolbar",
      },
      imageResize: {},
    }),
    [],
  );

  const quillFormats = useMemo(
    () => [
      "header",
      "bold",
      "italic",
      "underline",
      "blockquote",
      "list",
      "bullet",
      "code-block",
      "link",
      "image",
      "width",
      "height",
      "float",
      "display",
      "margin",
    ],
    [],
  );
  const [generationModel, setGenerationModel] = useState([]);
  const [generationModels, setGenerationModels] = useState([]);
  const [generationTypeSelection, setGenerationTypeSelection] = useState([]);
  const [modelsLoading, setModelsLoading] = useState(false);

  // Merge step 3 states
  const [images, setImages] = useState(formData.images || []);
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);
  const [previewFileLoading, setPreviewFileLoading] = useState(false);
  const [productFile, setProductFile] = useState(
    formData?.product_files || null,
  );
  const [previewFile, setPreviewFile] = useState(
    formData?.preview_file || null,
  );
  const fileInputRef = useRef(null);
  const previewFileInputRef = useRef(null);
  const ImageRef = useRef(null);
  const [isDragImg, setIsDragImg] = useState(false);
  const [isDragFile, setIsDragFile] = useState(false);
  const [isDragPreviewFile, setIsDragPreviewFile] = useState(false);
  const [productCategory, setProductCategory] = useState(
    formData.productCategory || [],
  );
  const [productCategories, setProductCategories] = useState([]);

  // "What's inside" bullets (all products) and "for you" qualifiers
  // (eBook-only). Each is a short-text array on the backend ({item}[] /
  // {text}[]) — these hold the text currently being typed into each list's
  // "add" input before it's committed to formData.
  const [whatsInsideDraft, setWhatsInsideDraft] = useState("");
  const [forYouDraft, setForYouDraft] = useState("");

  const addWhatsInsideItem = () => {
    const value = whatsInsideDraft.trim();
    if (!value) return;
    if ((formData.whatsInside || []).length >= 4) {
      toast.error("Maximum 4 items allowed for What You'll Get.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      whatsInside: [...(prev.whatsInside || []), { item: value }],
    }));
    setWhatsInsideDraft("");
  };

  const removeWhatsInsideItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      whatsInside: (prev.whatsInside || []).filter((_, i) => i !== index),
    }));
  };

  const addForYouItem = () => {
    const value = forYouDraft.trim();
    if (!value) return;
    if ((formData.qualifiers?.forYou || []).length >= 4) {
      toast.error("Maximum 4 items allowed for Who is this for.");
      return;
    }
    setFormData((prev) => ({
      ...prev,
      qualifiers: {
        ...prev.qualifiers,
        forYou: [...(prev.qualifiers?.forYou || []), { text: value }],
      },
    }));
    setForYouDraft("");
  };

  const removeForYouItem = (index) => {
    setFormData((prev) => ({
      ...prev,
      qualifiers: {
        ...prev.qualifiers,
        forYou: (prev.qualifiers?.forYou || []).filter((_, i) => i !== index),
      },
    }));
  };

  // Each list gets its own accent (violet for "what's inside", matching the
  // section's own header bar; emerald for "for you", matching its label) so
  // the two lists read as distinct, designed elements rather than one flat
  // gray style reused everywhere.
  const CHIP_TONES = {
    violet: {
      chip: "bg-violet-500/10 border-violet-500/25 text-violet-100",
      remove: "hover:bg-violet-500/20 text-violet-300/60 hover:text-red-400",
    },
    emerald: {
      chip: "bg-emerald-500/10 border-emerald-500/25 text-emerald-100",
      remove: "hover:bg-emerald-500/20 text-emerald-300/60 hover:text-red-400",
    },
  };

  // Renders committed entries as removable chips. `entry.item` (whatsInside)
  // or `entry.text` (qualifiers) — whichever is present — is the label shown.
  const renderChipList = (items, onRemove, emptyHint, tone = "violet") => {
    const t = CHIP_TONES[tone] ?? CHIP_TONES.violet;
    return (
      <div className="flex flex-wrap gap-2 mb-3">
        {(!items || items.length === 0) && (
          <p className="text-xs text-white/30 italic">{emptyHint}</p>
        )}
        {(items || []).map((entry, i) => (
          <span
            key={i}
            className={`inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full border text-sm font-medium shadow-sm transition-colors ${t.chip}`}
          >
            {entry.item ?? entry.text}
            <button
              type="button"
              onClick={() => onRemove(i)}
              className={`p-0.5 rounded-full transition-colors ${t.remove}`}
              aria-label={`Remove "${entry.item ?? entry.text}"`}
            >
              <X size={12} strokeWidth={3} />
            </button>
          </span>
        ))}
      </div>
    );
  };

  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${textarea.scrollHeight}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [formData.description]);

  const handleModelChange = (selectedOptions) => {
    const selected = selectedOptions || [];
    setGenerationModel(selected);
    const namesString = selected.map((opt) => opt.name).join(", ");
    setFormData((prev) => ({ ...prev, generationModel: namesString }));
    setErrors((prevErrors) => ({ ...prevErrors, generationModel: "" }));
  };

  const handleGenerationTypeChange = (selectedOptions) => {
    const selected = selectedOptions || [];
    setGenerationTypeSelection(selected);
    const valuesString = selected.map((opt) => opt.value).join(", ");
    setFormData((prev) => ({ ...prev, generationType: valuesString }));
    setErrors((prev) => ({ ...prev, generationType: "" }));
    // Reset model selection when generation types change
    setGenerationModel([]);
    setGenerationModels([]);
    setFormData((prev) => ({ ...prev, generationModel: "" }));
  };

  // Map frontend generation type values to backend model 'type' field values
  const GEN_TYPE_TO_MODEL_TYPE: Record<string, string | null> = {
    text: "text",
    code: "text",
    image: "image",
    audio: "audio",
    video: "video",
    "3d": null, // no dedicated backend type yet
  };

  // Reactive: fetch models matching the selected generation type(s)
  useEffect(() => {
    const fetchModelsByTypes = async () => {
      if (generationTypeSelection.length === 0) {
        setGenerationModels([]);
        return;
      }

      const backendTypes = [
        ...new Set(
          generationTypeSelection
            .map((opt) => GEN_TYPE_TO_MODEL_TYPE[opt.value])
            .filter(Boolean),
        ),
      ] as string[];

      if (backendTypes.length === 0) {
        setGenerationModels([]);
        return;
      }

      setModelsLoading(true);
      try {
        const allModels: { id: string | number; name: string }[] = [];
        const seenIds = new Set<string | number>();

        await Promise.all(
          backendTypes.map(async (type) => {
            const res = await fetch(
              `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/models/modelType/${type}`,
              {
                method: "GET",
                credentials: "include",
              },
            );
            if (res.ok) {
              const data = await res.json();
              if (data.success && data.data) {
                data.data.forEach(
                  (model: { id: string | number; name: string }) => {
                    if (!seenIds.has(model.id)) {
                      seenIds.add(model.id);
                      allModels.push({ id: model.id, name: model.name });
                    }
                  },
                );
              }
            }
          }),
        );

        setGenerationModels(allModels);

        // If editing: restore pre-selected model if still in filtered list
        if (formData.generationModel) {
          const preSelected = allModels.find(
            (m) => m.name === formData.generationModel,
          );
          setGenerationModel(preSelected ? [preSelected] : []);
        }
      } catch (error) {
        console.error("Error fetching models by type:", error);
      } finally {
        setModelsLoading(false);
      }
    };

    fetchModelsByTypes();
  }, [generationTypeSelection]);

  // Initialize generationTypeSelection from formData.generationType (comma-separated string)
  // Dependency includes formData.generationType so it re-runs when async edit data loads
  useEffect(() => {
    if (formData.generationType) {
      const selectedValues = formData.generationType
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      // Only update if the stored string doesn't already match current selection
      const currentValues = generationTypeSelection
        .map((o) => o.value)
        .join(", ");
      if (currentValues !== formData.generationType.trim()) {
        const mapped = selectedValues
          .map((val) => promptTypeOptions.find((o) => o.value === val))
          .filter(Boolean);
        setGenerationTypeSelection(mapped);
      }
    }
  }, [formData.generationType]); // re-run when formData loads from API on edit

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/category?limit=0`,
        );
        const categories = response.data.docs.map((cat) => ({
          id: cat.id,
          label: cat.label,
          value: cat.value,
        }));
        setProductCategories(categories);
      } catch (error) {
        console.error("Error fetching categories:", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    if (productCategories.length > 0) {
      if (formData.productCategory) {
        const selectedCategory = productCategories.find(
          (cat) =>
            cat.id ===
            (typeof formData.productCategory === "object"
              ? formData.productCategory.id
              : formData.productCategory),
        );
        if (selectedCategory) setProductCategory(selectedCategory);
      } else {
        // Auto-select "Learning & Development" as the default category
        const defaultCategory =
          productCategories.find(
            (cat) =>
              cat.label?.toLowerCase().includes("learning") ||
              cat.value?.toLowerCase().includes("learning"),
          ) || productCategories[0];
        setProductCategory(defaultCategory);
        setFormData((prev) => ({
          ...prev,
          productCategory: defaultCategory.id,
        }));
      }
    }
  }, [formData.productCategory, productCategories, setFormData]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "price" || name === "discountedPrice") {
      if (!/^\d*\.?\d{0,1}$/.test(value) && value !== "") return;
      if (parseFloat(value) < 0) return;
      const num = parseFloat(value);
      if (!isNaN(num) && num > 0 && num < 15) {
        setErrors((prev) => ({
          ...prev,
          [name]: `${name === 'price' ? 'Price' : 'Discounted price'} must be 0 (free) or at least 15 credits.`,
        }));
      } else {
        setErrors((prev) => ({ ...prev, [name]: "" }));
      }
      
      // additional check for discounted price
      if (name === "discountedPrice" && !isNaN(num) && value !== "") {
        const originalPrice = parseFloat(formData.price);
        if (!isNaN(originalPrice) && num >= originalPrice) {
          setErrors((prev) => ({
            ...prev,
            discountedPrice: "Discounted price must be less than the original price.",
          }));
        }
      }
      if (name === "price" && formData.discountedPrice) {
         const dPrice = parseFloat(formData.discountedPrice);
         if (!isNaN(dPrice) && !isNaN(num) && dPrice >= num) {
           setErrors((prev) => ({
             ...prev,
             discountedPrice: "Discounted price must be less than the original price.",
           }));
         } else {
           setErrors((prev) => ({ ...prev, discountedPrice: "" }));
         }
      }
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name !== "price" && name !== "discountedPrice" && value.trim() !== "") setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleProductChange = (selectedOption) => {
    setProductCategory(selectedOption || null);
    setFormData((prev) => ({
      ...prev,
      productCategory: selectedOption,
      productCategoryLabel: selectedOption ? selectedOption?.label : "",
    }));
  };

  const handleFileChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (formData?.images?.length >= 5) {
      setErrors({ images: "You have already uploaded 5 images." });
      if (e.target.value !== undefined) e.target.value = "";
      return;
    }
    if (formData?.images?.length + files.length > 5) {
      setErrors({ images: "You can only upload up to 5 images in total." });
      if (e.target.value !== undefined) e.target.value = "";
      return;
    }

    const validFiles = Array.from(files);
    if (validFiles.length > 0) {
      setLoading(true);
      let uploadedImages = [];
      try {
        for (const file of validFiles) {
          const fileFormData = new FormData();
          fileFormData.append("file", file);

          const mediaRes = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/media?depth=0`,
            { method: "POST", credentials: "include", body: fileFormData },
          );

          const mediaData = await mediaRes.json();
          if (mediaRes.ok && mediaData?.doc?.id) {
            uploadedImages.push({
              id: mediaData?.doc?.id,
              image: mediaData?.doc?.url,
              filename: mediaData?.doc?.filename,
            });
          } else throw new Error("Failed to upload an image.");
        }

        if (uploadedImages.length > 0) {
          setFormData((prevData) => ({
            ...prevData,
            images: [...(prevData.images || []), ...uploadedImages],
          }));
          setErrors((prev) => ({ ...prev, images: "" }));
        }
      } catch (error) {
        console.error("Image upload error:", error);
        setErrors((prev) => ({ ...prev, images: "Media upload failed." }));
      } finally {
        setLoading(false);
        if (e.target.value !== undefined) e.target.value = "";
      }
    }
  };

  const removeImages = (indexToRemove) => {
    setFormData((prevData) => ({
      ...prevData,
      images: prevData.images.filter((_, index) => index !== indexToRemove),
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="mx-auto text-gray-100 w-full max-w-full"
    >
      <div className="mb-8 border-b border-[hsl(var(--border))]/50 pb-6">
        <div className="flex items-center gap-4">
          {!isEditing && (
            <button
              onClick={prevStep}
              className="flex items-center justify-center shrink-0 w-10 h-10 p-0 rounded-full bg-[hsl(var(--muted))] hover:bg-[hsl(var(--primary))]/20 hover:text-[hsl(var(--primary))] transition-colors border border-[hsl(var(--border))]"
            >
              <ChevronLeft size={20} className="relative z-10" />
            </button>
          )}
          <div className="flex-1 w-full overflow-hidden">
            <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight text-wrap text-balance">
              Product Configuration
            </h2>
            <p className="text-sm md:text-base text-white/50 mt-1 font-medium text-wrap text-balance w-full">
              Dial in the details, format, pricing, and specific assets for your
              listing. Everything automatically syncs.
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-10 pb-8">
        {/* SECTION 1: Essentials */}
        <section className="bg-white/[0.02] p-6 md:p-8 rounded-[2rem] border border-white/5 shadow-2xl relative overflow-hidden backdrop-blur-xl group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-[hsl(var(--primary))] to-purple-500/50" />
          <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3 tracking-wide">
            <Type className="w-5 h-5 text-[hsl(var(--primary))]" /> ESSENTIALS
          </h3>
          <div className="space-y-8">
            <div className="group">
              <label className="block text-xs font-bold tracking-widest mb-3 text-white/70 uppercase">
                {formData.listingCategory === "e-book" ? "eBook Title" : "Give it a catchy title"} <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                maxLength={55}
                placeholder="e.g., Cinematic Sci-Fi Character Prompts"
                className="w-full px-5 py-4 h-14 border border-white/10 rounded-2xl bg-white/[0.03] text-white focus:bg-white/10 focus:border-white/20 focus:outline-none focus:ring-4 focus:ring-[hsl(var(--primary))]/20 transition-all text-lg font-bold placeholder:text-white/30 shadow-inner"
              />
              <p className="text-xs text-white/40 mt-2">
                {(formData.name || "").length}/55 — short and scannable beats descriptive.
              </p>
              {errors.name && (
                <p className="text-xs text-red-500 mt-2 font-bold">{errors.name}</p>
              )}
            </div>
            {formData.listingCategory === "e-book" && (
              // Only the ebook product page currently renders `tagline` — hide the field for every
              // other listing type so sellers can't fill in a value that's silently stored and never shown.
              <div className="group">
                <label className="block text-xs font-bold tracking-widest mb-3 text-white/70 uppercase">
                  Tagline <span className="text-white/40 normal-case font-medium">(optional)</span>
                </label>
                <Input
                  type="text"
                  name="tagline"
                  value={formData.tagline || ""}
                  onChange={handleChange}
                  maxLength={100}
                  placeholder="A punchy one-line hook shown under the title on the product page"
                  className="w-full px-5 py-4 h-14 border border-white/10 rounded-2xl bg-white/[0.03] text-white focus:bg-white/10 focus:border-white/20 focus:outline-none focus:ring-4 focus:ring-[hsl(var(--primary))]/20 transition-all text-base font-medium placeholder:text-white/30 shadow-inner"
                />
                <p className="text-xs text-white/40 mt-2">
                  {(formData.tagline || "").length}/100 — shown as-is, not derived from the description below.
                </p>
              </div>
            )}
            <div className="group">
              <label className="block text-xs font-bold tracking-widest mb-3 text-white/70 uppercase">
                {formData.listingCategory === "e-book" ? "Description" : "Describe your product"} <span className="text-red-500">*</span>
              </label>
              <div className="rounded-2xl border border-white/10 bg-white/[0.03] focus-within:bg-white/10 focus-within:border-white/20 focus-within:ring-4 focus-within:ring-[hsl(var(--primary))]/20 transition-all font-medium quill-custom-editor">
                <style>{`
                  #product-editor-toolbar .ql-picker.ql-header {
                    width: 110px;
                    color: white;
                  }
                  #product-editor-toolbar .ql-picker.ql-header .ql-picker-label {
                    border: 1px solid rgba(255,255,255,0.15);
                    border-radius: 0.375rem;
                    background-color: transparent;
                    padding-left: 8px;
                  }
                  #product-editor-toolbar .ql-picker.ql-header.ql-expanded .ql-picker-label {
                    border-bottom-color: transparent;
                    border-bottom-left-radius: 0;
                    border-bottom-right-radius: 0;
                    background-color: rgba(255,255,255,0.1);
                  }
                  #product-editor-toolbar .ql-picker.ql-header .ql-picker-options {
                    border: 1px solid rgba(255,255,255,0.2) !important;
                    border-radius: 0 0 0.375rem 0.375rem;
                    background-color: #1e1e2c !important;
                    max-height: 125px !important;
                    overflow-y: auto !important;
                    width: 100%;
                    margin-top: -1px;
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.5);
                    padding: 0;
                    scrollbar-width: none;
                    -ms-overflow-style: none;
                  }
                  #product-editor-toolbar .ql-picker.ql-header .ql-picker-options::-webkit-scrollbar {
                    display: none;
                  }
                  #product-editor-toolbar .ql-picker.ql-header .ql-picker-item {
                    color: white !important;
                    padding: 6px 8px !important;
                  }
                  #product-editor-toolbar .ql-picker.ql-header .ql-picker-item:hover,
                  #product-editor-toolbar .ql-picker.ql-header .ql-picker-item.ql-selected {
                    background-color: rgba(255,255,255,0.1);
                    color: hsl(var(--primary)) !important;
                  }
                  /* Force Quill Editor to match Tailwind Prose typography sizes and margins */
                  .quill-custom-editor .ql-editor h1 {
                    font-size: 2.75em !important;
                    font-weight: 600 !important;
                    margin-top: 0 !important;
                    margin-bottom: 0.8888em !important;
                    line-height: 1.11 !important;
                    color: white !important;
                  }
                  .quill-custom-editor .ql-editor h2 {
                    font-size: 2em !important;
                    font-weight: 600 !important;
                    margin-top: 2em !important;
                    margin-bottom: 1em !important;
                    line-height: 1.3333 !important;
                    color: white !important;
                  }
                  .quill-custom-editor .ql-editor h3 {
                    font-size: 1.75em !important;
                    font-weight: 600 !important;
                    margin-top: 1.6em !important;
                    margin-bottom: 0.6em !important;
                    line-height: 1.6 !important;
                    color: white !important;
                  }
                  .quill-custom-editor .ql-editor > :first-child {
                    margin-top: 0 !important;
                  }
                `}</style>
                <div
                  id="product-editor-toolbar"
                  className="ql-toolbar ql-snow gap-1"
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    padding: "8px 10px",
                    background: "transparent",
                    border: "none",
                    borderBottom: "1px solid rgba(255,255,255,0.1)",
                  }}
                >
                  <select
                    className="ql-header"
                    defaultValue=""
                    title="Heading Level"
                    onChange={(e) => e.persist()}
                  >
                    <option value="1">H1</option>
                    <option value="2">H2</option>
                    <option value="3">H3</option>
                    <option value="">Normal</option>
                  </select>

                  <button
                    className="ql-bold min-h-0 ms-2"
                    type="button"
                    title="Bold"
                  />
                  <button
                    className="ql-italic min-h-0"
                    type="button"
                    title="Italic"
                  />
                  <button
                    className="ql-underline min-h-0"
                    type="button"
                    title="Underline"
                  />

                  <button
                    className="ql-blockquote min-h-0 ms-2"
                    type="button"
                    title="Blockquote"
                  />
                  <button
                    className="ql-link min-h-0 ms-2"
                    type="button"
                    title="Insert Link"
                  />

                  <button
                    className="ql-list min-h-0 ms-2"
                    value="ordered"
                    type="button"
                    title="Numbered List"
                  />
                  <button
                    className="ql-list min-h-0"
                    value="bullet"
                    type="button"
                    title="Bulleted List"
                  />
                  <button
                    className="ql-code-block min-h-0"
                    type="button"
                    title="Code Block"
                  />
                </div>

                <ReactQuill
                  value={formData.description || ""}
                  onChange={(val) => {
                    setFormData((prev) => ({ ...prev, description: val }));
                    if (val.replace(/<(.|\n)*?>/g, "").trim().length > 0) {
                      setErrors((prev) => ({ ...prev, description: "" }));
                    }
                  }}
                  modules={quillModules}
                  formats={quillFormats}
                  scrollingContainer="#dashboard-scroll-container"
                  placeholder={formData.listingCategory === "e-book" ? "Tell buyers what this eBook is about, what they'll learn, and why it's useful." : "What makes this product unique? Who is it for? Include key features..."}
                  theme="snow"
                  className="text-white text-base [&>.ql-container]:min-h-[120px] [&>.ql-container]:!border-none [&>.ql-container]:rounded-b-2xl [&_button]:!text-white [&_button:hover]:!text-[hsl(var(--primary))]"
                />
              </div>
              {errors.description && (
                <p className="text-xs text-red-500 mt-2 font-bold">
                  {errors.description}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2: Details & Pricing */}
        <section className="bg-white/[0.02] p-6 md:p-8 rounded-[2rem] border border-white/5 shadow-2xl relative overflow-hidden backdrop-blur-xl group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-blue-500 to-cyan-500/50" />
          <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3 tracking-wide uppercase">
            <Settings2 className="w-5 h-5 text-blue-500" /> Details & Pricing
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-10">
            {isEditing && (
              <div className="group min-w-0 lg:col-span-2">
                <label className="text-xs font-bold tracking-widest mb-3 text-white/70 uppercase flex items-center gap-2 flex-wrap">
                  <PackageOpen size={14} className="shrink-0" />
                  <span className="min-w-0 break-words text-wrap">
                    What are you sharing?
                  </span>
                  <span className="text-red-500 -ml-1 shrink-0">*</span>
                </label>
                <Select
                  options={listingCategoryOptions}
                  className="w-full text-base font-medium"
                  getOptionLabel={(e) => e.label}
                  getOptionValue={(e) => e.value}
                  value={
                    listingCategoryOptions.find(
                      (o) => o.value === formData.listingCategory,
                    ) || null
                  }
                  onChange={(selectedOption) => {
                    const value = selectedOption?.value || "";
                    setFormData((prev) => ({
                      ...prev,
                      listingCategory: value,
                      // Reset bundle-only fields when switching away from bundle
                      ...(value !== "bundle"
                        ? { bundleType: "", generationType: "" }
                        : {}),
                    }));
                    if (value !== "bundle") {
                      setGenerationTypeSelection([]);
                      setGenerationModel([]);
                      setGenerationModels([]);
                    }
                    setErrors((prev) => ({ ...prev, listingCategory: "" }));
                  }}
                  placeholder="Select what you're sharing..."
                  styles={{
                    control: (base, state) => ({
                      ...base,
                      backgroundColor: "rgba(255, 255, 255, 0.03)",
                      borderColor: state.isFocused
                        ? "#3b82f6"
                        : "rgba(255, 255, 255, 0.1)",
                      borderRadius: "1rem",
                      padding: "0.4rem 0.25rem",
                      boxShadow: state.isFocused
                        ? "0 0 0 3px rgba(59,130,246,0.15)"
                        : "none",
                      transition: "all 0.2s ease",
                    }),
                    singleValue: (base) => ({
                      ...base,
                      color: "white",
                      fontWeight: 700,
                    }),
                    placeholder: (base) => ({
                      ...base,
                      color: "rgba(255,255,255,0.3)",
                    }),
                    menu: (base) => ({
                      ...base,
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "1rem",
                      overflow: "hidden",
                      boxShadow: "0 20px 40px -10px rgba(0,0,0,0.5)",
                    }),
                    menuList: (base) => ({
                      ...base,
                      "::-webkit-scrollbar": { display: "none" },
                      msOverflowStyle: "none",
                      scrollbarWidth: "none",
                    }),
                    option: (base, state) => ({
                      ...base,
                      backgroundColor: state.isFocused
                        ? "rgba(59,130,246,0.15)"
                        : "transparent",
                      color: state.isFocused ? "#3b82f6" : "white",
                      cursor: "pointer",
                      fontWeight: state.isFocused ? 700 : 500,
                    }),
                    indicatorSeparator: () => ({ display: "none" }),
                    dropdownIndicator: (base) => ({
                      ...base,
                      color: "rgba(255,255,255,0.4)",
                      "&:hover": { color: "rgba(255,255,255,0.8)" },
                    }),
                    input: (base) => ({
                      ...base,
                      color: "white",
                    }),
                  }}
                />
                {errors.listingCategory && (
                  <p className="text-xs text-red-500 mt-2 font-bold">
                    {errors.listingCategory}
                  </p>
                )}
              </div>
            )}

            {formData.listingCategory === "bundle" && (
              <div className="group min-w-0">
                <label className="text-xs font-bold tracking-widest mb-3 text-white/70 uppercase flex items-center gap-2 flex-wrap">
                  <Paintbrush size={14} className="shrink-0" />
                  <span className="min-w-0 break-words text-wrap">
                    Bundle type
                  </span>
                  <span className="text-red-500 -ml-1 shrink-0">*</span>
                </label>
                <Select
                  options={bundleTypeOptions}
                  className="w-full text-base font-medium"
                  getOptionLabel={(e) => e.label}
                  getOptionValue={(e) => e.value}
                  value={
                    bundleTypeOptions.find(
                      (o) => o.value === formData.bundleType,
                    ) || null
                  }
                  onChange={(selectedOption) => {
                    setFormData((prev) => ({
                      ...prev,
                      bundleType: selectedOption?.value || "",
                      // Reset generationType and selection when bundle type changes
                      generationType: "",
                    }));
                    setGenerationTypeSelection([]);
                    setErrors((prev) => ({ ...prev, bundleType: "" }));
                  }}
                  placeholder="Select bundle type..."
                  styles={{
                    control: (base, state) => ({
                      ...base,
                      backgroundColor: "rgba(255, 255, 255, 0.03)",
                      borderColor: state.isFocused
                        ? "#3b82f6"
                        : "rgba(255, 255, 255, 0.1)",
                      borderRadius: "1rem",
                      padding: "0.4rem 0.25rem",
                      boxShadow: state.isFocused
                        ? "0 0 0 3px rgba(59,130,246,0.15)"
                        : "none",
                      transition: "all 0.2s ease",
                    }),
                    singleValue: (base) => ({
                      ...base,
                      color: "white",
                      fontWeight: 700,
                    }),
                    placeholder: (base) => ({
                      ...base,
                      color: "rgba(255,255,255,0.3)",
                    }),
                    menu: (base) => ({
                      ...base,
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "1rem",
                      overflow: "hidden",
                      boxShadow: "0 20px 40px -10px rgba(0,0,0,0.5)",
                    }),
                    menuList: (base) => ({
                      ...base,
                      "::-webkit-scrollbar": { display: "none" },
                      msOverflowStyle: "none",
                      scrollbarWidth: "none",
                    }),
                    option: (base, state) => ({
                      ...base,
                      backgroundColor: state.isFocused
                        ? "rgba(59,130,246,0.15)"
                        : "transparent",
                      color: state.isFocused ? "#3b82f6" : "white",
                      cursor: "pointer",
                      fontWeight: state.isFocused ? 700 : 500,
                    }),
                    indicatorSeparator: () => ({ display: "none" }),
                    dropdownIndicator: (base) => ({
                      ...base,
                      color: "rgba(255,255,255,0.4)",
                      "&:hover": { color: "rgba(255,255,255,0.8)" },
                    }),
                    input: (base) => ({
                      ...base,
                      color: "white",
                    }),
                  }}
                />
                {errors.bundleType && (
                  <p className="text-xs text-red-500 mt-2 font-bold">
                    {errors.bundleType}
                  </p>
                )}
              </div>
            )}

            <div
              className={`group min-w-0 md:mt-6 lg:mt-0 ${formData.listingCategory !== "bundle" ? "lg:col-span-2" : ""}`}
            >
              <label className="text-xs font-bold tracking-widest mb-3 text-white/70 uppercase flex flex-wrap">
                <span className="min-w-0 break-words text-wrap">
                  Which category fits best?
                </span>
              </label>
              <Select
                options={productCategories}
                className="w-full text-base font-medium"
                getOptionLabel={(e) => e.label}
                getOptionValue={(e) => String(e.id)}
                value={productCategory}
                onChange={handleProductChange}
                isLoading={productCategories.length === 0}
                placeholder="Choose the closest match..."
                styles={{
                  control: (base, state) => ({
                    ...base,
                    backgroundColor: "rgba(255, 255, 255, 0.03)",
                    borderColor: state.isFocused
                      ? "#3b82f6"
                      : "rgba(255, 255, 255, 0.1)",
                    borderRadius: "1rem",
                    padding: "0.4rem 0.25rem",
                    boxShadow: state.isFocused
                      ? "0 0 0 3px rgba(59,130,246,0.15)"
                      : "none",
                    transition: "all 0.2s ease",
                  }),
                  singleValue: (base) => ({
                    ...base,
                    color: "white",
                  }),
                  menu: (base) => ({
                    ...base,
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "1rem",
                    overflow: "hidden",
                    boxShadow: "0 20px 40px -10px rgba(0,0,0,0.5)",
                  }),
                  menuList: (base) => ({
                    ...base,
                    paddingBottom: "4px",
                    "::-webkit-scrollbar": {
                      display: "none",
                    },
                    msOverflowStyle: "none",
                    scrollbarWidth: "none",
                  }),
                  option: (base, state) => ({
                    ...base,
                    backgroundColor: state.isFocused
                      ? "rgba(59,130,246,0.15)"
                      : "transparent",
                    color: state.isFocused ? "#3b82f6" : "white",
                    cursor: "pointer",
                    fontWeight: state.isFocused ? 700 : 500,
                  }),
                  input: (base) => ({
                    ...base,
                    color: "white",
                  }),
                }}
              />
            </div>

            {formData.listingCategory === "bundle" &&
              formData.bundleType === "prompts" && (
                <div className="group lg:col-span-2 border-t border-white/10 pt-8 mt-2 min-w-0">
                  <label className="text-xs font-bold tracking-widest mb-3 text-white/70 uppercase flex items-center gap-2">
                    <Paintbrush size={14} className="shrink-0" />
                    <span className="min-w-0 break-words text-wrap">
                      What output type does your prompt generate?
                    </span>
                  </label>
                  <Select
                    isMulti
                    options={promptTypeOptions}
                    className="w-full text-base font-medium"
                    getOptionLabel={(e) => e.label}
                    getOptionValue={(e) => e.value}
                    value={generationTypeSelection}
                    onChange={handleGenerationTypeChange}
                    hideSelectedOptions={false}
                    placeholder="Select prompt types..."
                    styles={{
                      control: (base, state) => ({
                        ...base,
                        backgroundColor: "rgba(255, 255, 255, 0.03)",
                        borderColor: state.isFocused
                          ? "#3b82f6"
                          : "rgba(255, 255, 255, 0.1)",
                        borderRadius: "1rem",
                        padding: "0.4rem 0.25rem",
                        boxShadow: state.isFocused
                          ? "0 0 0 3px rgba(59,130,246,0.15)"
                          : "none",
                        transition: "all 0.2s ease",
                      }),
                      multiValue: (base) => ({
                        ...base,
                        backgroundColor: "#3b82f6",
                        borderRadius: "0.6rem",
                        padding: "2px 4px",
                      }),
                      multiValueLabel: (base) => ({
                        ...base,
                        color: "#ffffff",
                        fontWeight: 700,
                      }),
                      multiValueRemove: (base) => ({
                        ...base,
                        color: "#ffffff",
                        "&:hover": {
                          backgroundColor: "rgba(0,0,0,0.2)",
                          borderRadius: "0 0.5rem 0.5rem 0",
                        },
                      }),
                      menu: (base) => ({
                        ...base,
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "1rem",
                        overflow: "hidden",
                        boxShadow: "0 20px 40px -10px rgba(0,0,0,0.4)",
                      }),
                      option: (base, state) => ({
                        ...base,
                        backgroundColor: state.isFocused
                          ? "rgba(59,130,246,0.15)"
                          : state.isSelected
                            ? "rgba(59,130,246,0.08)"
                            : "transparent",
                        color: state.isFocused
                          ? "#3b82f6"
                          : state.isSelected
                            ? "#93c5fd"
                            : "white",
                        cursor: "pointer",
                        fontWeight:
                          state.isFocused || state.isSelected ? 700 : 500,
                      }),
                      input: (base) => ({
                        ...base,
                        color: "white",
                      }),
                    }}
                  />
                  {errors.generationType && (
                    <p className="text-xs text-red-500 mt-2 font-bold">
                      {errors.generationType}
                    </p>
                  )}
                </div>
              )}

            {formData.listingCategory === "bundle" &&
              formData.bundleType === "prompts" && (
                <div className="group lg:col-span-2 border-t border-white/10 pt-8 mt-2 min-w-0">
                  <label className="text-xs font-bold tracking-widest mb-3 text-white/70 uppercase">
                    <span className="min-w-0 break-words text-wrap">
                      Which AI models are compatible with this prompt?
                    </span>
                  </label>
                  <Select
                    isMulti
                    options={generationModels}
                    className="w-full text-base font-medium"
                    getOptionLabel={(e) => e.name}
                    getOptionValue={(e) => String(e.id)}
                    value={generationModel}
                    onChange={handleModelChange}
                    isLoading={modelsLoading}
                    hideSelectedOptions={false}
                    noOptionsMessage={() =>
                      generationTypeSelection.length === 0
                        ? "Select a generation type first"
                        : "No models found for the selected type(s)"
                    }
                    placeholder="Search or select models..."
                    menuPortalTarget={
                      typeof document !== "undefined" ? document.body : null
                    }
                    menuPosition="fixed"
                    styles={{
                      control: (base, state) => ({
                        ...base,
                        backgroundColor: "rgba(255, 255, 255, 0.03)",
                        borderColor: state.isFocused
                          ? "#3b82f6"
                          : "rgba(255, 255, 255, 0.1)",
                        borderRadius: "1rem",
                        padding: "0.4rem 0.25rem",
                        boxShadow: state.isFocused
                          ? "0 0 0 3px rgba(59,130,246,0.15)"
                          : "none",
                        transition: "all 0.2s ease",
                      }),
                      multiValue: (base) => ({
                        ...base,
                        backgroundColor: "#3b82f6",
                        borderRadius: "0.6rem",
                        padding: "2px 4px",
                      }),
                      multiValueLabel: (base) => ({
                        ...base,
                        color: "#ffffff",
                        fontWeight: 700,
                      }),
                      multiValueRemove: (base) => ({
                        ...base,
                        color: "#ffffff",
                        "&:hover": {
                          backgroundColor: "rgba(0,0,0,0.2)",
                          borderRadius: "0 0.5rem 0.5rem 0",
                        },
                      }),
                      menu: (base) => ({
                        ...base,
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "1rem",
                        overflow: "hidden",
                        boxShadow: "0 20px 40px -10px rgba(0,0,0,0.4)",
                      }),
                      menuList: (base) => ({
                        ...base,
                        "::-webkit-scrollbar": {
                          display: "none",
                        },
                        msOverflowStyle: "none",
                        scrollbarWidth: "none",
                      }),
                      option: (base, state) => ({
                        ...base,
                        backgroundColor: state.isFocused
                          ? "rgba(59,130,246,0.15)"
                          : state.isSelected
                            ? "rgba(59,130,246,0.08)"
                            : "transparent",
                        color: state.isFocused
                          ? "#3b82f6"
                          : state.isSelected
                            ? "#93c5fd"
                            : "white",
                        cursor: "pointer",
                        fontWeight:
                          state.isFocused || state.isSelected ? 700 : 500,
                      }),
                      input: (base) => ({
                        ...base,
                        color: "white",
                      }),
                    }}
                  />
                </div>
              )}

            <div className="group lg:col-span-2 border-t border-white/10 pt-8 mt-2 min-w-0 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="min-w-0">
                <label className="text-xs font-bold tracking-widest mb-3 text-white/70 uppercase flex items-center gap-1.5 flex-wrap">
                  <span className="min-w-0 break-words text-wrap">
                    Set your price (In Credits)
                  </span>
                  <span className="text-red-500 shrink-0">*</span>
                </label>
                <div className="relative w-full">
                  <Input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="e.g. 50"
                    className="w-full h-16 pl-[4.5rem] pr-6 border border-white/10 rounded-2xl bg-white/[0.03] text-white focus:bg-white/10 focus:outline-none focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all text-2xl font-black shadow-inner"
                    autoComplete="off"
                  />
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 p-2 bg-amber-500/10 rounded-xl pointer-events-none">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="coin"
                      className="w-6 h-6 object-contain"
                      width={24}
                      height={24}
                    />
                  </div>
                </div>
                {errors.price && (
                  <p className="text-xs text-red-400 mt-2 font-semibold flex items-start gap-1.5 break-words">
                    <span className="shrink-0 mt-0.5">⚠</span>
                    <span className="flex-1 min-w-0 break-words">{errors.price}</span>
                  </p>
                )}
                {!errors.price && (
                  <p className="text-xs text-white/50 mt-3 font-bold tracking-wide uppercase flex items-center gap-1.5">
                    {parseFloat(formData.price) > 0 && parseFloat(formData.price) >= 15 ? (
                      <span className="text-emerald-400">
                        ≈ $
                        {(parseFloat(formData.price) * 0.012).toLocaleString(
                          "en-US",
                          { minimumFractionDigits: 2, maximumFractionDigits: 3 },
                        )}{" "}
                        USD
                      </span>
                    ) : (
                      <span>Set 0 for free · or min 15 joules to sell.</span>
                    )}
                  </p>
                )}
              </div>

              <div className="min-w-0">
                <label className="text-xs font-bold tracking-widest mb-3 text-white/70 uppercase flex items-center gap-1.5 flex-wrap">
                  <span className="min-w-0 break-words text-wrap">
                    {formData.listingCategory === "e-book" ? "Sale Price (Optional)" : "Discounted Price (Optional)"}
                  </span>
                </label>
                <div className="relative w-full">
                  <Input
                    type="number"
                    name="discountedPrice"
                    value={formData.discountedPrice || ""}
                    onChange={handleChange}
                    placeholder="e.g. 30"
                    className="w-full h-16 pl-[4.5rem] pr-6 border border-white/10 rounded-2xl bg-white/[0.03] text-white focus:bg-white/10 focus:outline-none focus:ring-4 focus:ring-amber-500/20 focus:border-amber-500/50 transition-all text-2xl font-black shadow-inner"
                    autoComplete="off"
                  />
                  <div className="absolute left-5 top-1/2 -translate-y-1/2 p-2 bg-amber-500/10 rounded-xl pointer-events-none">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                      alt="coin"
                      className="w-6 h-6 object-contain"
                      width={24}
                      height={24}
                    />
                  </div>
                </div>
                {errors.discountedPrice && (
                  <p className="text-xs text-red-400 mt-2 font-semibold flex items-start gap-1.5 break-words">
                    <span className="shrink-0 mt-0.5">⚠</span>
                    <span className="flex-1 min-w-0 break-words">{errors.discountedPrice}</span>
                  </p>
                )}
                {!errors.discountedPrice && (
                  <>
                    {parseFloat(formData.discountedPrice) > 0 && parseFloat(formData.discountedPrice) >= 15 ? (
                      <p className="text-xs text-white/50 mt-3 font-bold tracking-wide uppercase flex items-center gap-1.5">
                        <span className="text-emerald-400">
                          ≈ $
                          {(parseFloat(formData.discountedPrice) * 0.012).toLocaleString(
                            "en-US",
                            { minimumFractionDigits: 2, maximumFractionDigits: 3 },
                          )}{" "}
                          USD
                        </span>
                      </p>
                    ) : (
                      <p className="text-xs text-white/40 mt-2">
                        Must be less than the original price.
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Deliverables */}
        <section className="bg-white/[0.02] p-6 md:p-8 rounded-[2rem] border border-white/5 shadow-2xl relative overflow-hidden backdrop-blur-xl group">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-emerald-400 to-teal-500/50" />
          <h3 className="text-xl font-black text-white mb-8 flex items-center gap-3 tracking-wide uppercase">
            <PackageOpen className="w-5 h-5 text-emerald-400" /> Media &
            Deliverables
          </h3>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 lg:gap-12">
            {/* MEDIA UPLOAD */}
            <div className="group flex flex-col min-w-0 w-full">
              <div className="flex justify-between items-end mb-4">
                <label className="block text-xs font-bold tracking-widest text-white/70 uppercase">
                  {formData.listingCategory === "e-book" ? (
                    <>Book Cover & Additional Images <span className="text-red-500">*</span></>
                  ) : (
                    <>Product Visuals <span className="text-red-500">*</span></>
                  )}
                </label>
                <span className="text-[10px] uppercase font-bold text-emerald-500/80 bg-emerald-500/10 px-2 py-1 rounded-md">
                  Max 5 items
                </span>
              </div>

              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragImg(true);
                }}
                onDragLeave={() => setIsDragImg(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragImg(false);
                  handleFileChange({ target: { files: e.dataTransfer.files } });
                }}
                onClick={() => ImageRef.current?.click()}
                className={`relative flex flex-col items-center justify-center w-full h-56 border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300 ${
                  isDragImg
                    ? "border-emerald-500 bg-emerald-500/10 scale-[1.02]"
                    : "border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                }`}
              >
                {loading ? (
                  <div className="flex flex-col items-center space-y-4">
                    <span className="loader border-4 border-t-emerald-500 border-[hsl(var(--muted))] rounded-full w-10 h-10 animate-spin"></span>
                    <span className="text-emerald-500 font-bold uppercase tracking-widest text-xs">
                      Uploading...
                    </span>
                  </div>
                ) : (
                  <>
                    <div className="p-4 bg-white/5 rounded-2xl mb-4 shadow-sm border border-white/5">
                      <ImageIcon className="w-8 h-8 text-emerald-400" />
                    </div>
                    <div className="flex flex-col items-center justify-center text-center px-2 sm:px-6 w-full min-w-0">
                      <p className="text-sm font-bold text-white break-words w-full">
                        <span className="text-emerald-400 hover:underline">
                          Click to browse
                        </span>{" "}
                        or drag and drop
                      </p>
                      <p className="text-[11px] text-white/40 mt-2 font-bold tracking-wide w-full px-2 break-words text-balance text-center">
                        {formData.listingCategory === "e-book"
                          ? "JPEG, PNG, WEBP — portrait book-cover shape recommended (e.g. 1000×1500px, 2:3), Max 10MB"
                          : "JPEG, PNG, WEBP — 16:9 landscape recommended (e.g. 1280×720), Max 10MB"}
                      </p>
                    </div>
                  </>
                )}
                <input
                  type="file"
                  ref={ImageRef}
                  accept="image/*"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              {formData.listingCategory === "e-book" && (
                <p className="w-full text-wrap break-words text-[11px] text-white/50 mt-4 font-medium leading-relaxed opacity-80 pl-2">
                  Your first image becomes the book cover shown on the product
                  page — it renders in a tall portrait frame, so a landscape
                  photo will show boxed-in with empty space rather than
                  filling it.
                </p>
              )}

              {formData?.images?.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-3 bg-white/[0.02] p-3 rounded-2xl border border-white/5">
                  {formData.images.map((img, index) => (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      key={index}
                      className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border border-white/10 shadow-sm group hover:border-emerald-500 transition-colors flex-none"
                    >
                      <Image
                        src={img?.url || img?.image}
                        alt="Uploaded"
                        className="w-full h-full object-cover"
                        width={128}
                        height={128}
                      />
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          removeImages(index);
                        }}
                        className="absolute top-1.5 right-1.5 bg-black/70 backdrop-blur-md text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:scale-110"
                      >
                        <X size={14} strokeWidth={3} />
                      </button>
                      {index === 0 && (
                        <div className="absolute bottom-0 left-0 right-0 bg-emerald-500/90 backdrop-blur-sm p-1 text-center">
                          <span className="text-[9px] uppercase font-bold tracking-widest text-white">
                            Cover
                          </span>
                        </div>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
              {formData?.images?.length > 0 && (
                <p className="text-right text-[10px] text-white/30 font-black uppercase tracking-widest mt-2 mr-1">
                  10MB Limit per image
                </p>
              )}
              {errors.images && (
                <p className="text-xs text-red-500 mt-2 font-bold pl-2">{errors.images}</p>
              )}
            </div>

            {/* DELIVERABLE UPLOAD */}
            <div className="group flex flex-col min-w-0 w-full">
              <div className="flex justify-between items-end mb-4">
                <label className="block text-xs font-bold tracking-widest text-white/70 uppercase">
                  Secure Delivery File <span className="text-red-500">*</span>
                </label>
              </div>
              {!productFile && !formData?.product_files?.url ? (
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragFile(true);
                  }}
                  onDragLeave={() => setIsDragFile(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragFile(false);
                    handleUploadFile({
                      event: { target: { files: e.dataTransfer.files } },
                      updateFileState: setProductFile,
                      setLoading: setFileLoading,
                      updateFormData: setFormData,
                      updateErrors: setErrors,
                    });
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative flex flex-col items-center justify-center w-full h-56 border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300 ${
                    isDragFile
                      ? "border-teal-500 bg-teal-500/10 scale-[1.02]"
                      : "border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                  }`}
                >
                  {fileLoading ? (
                    <div className="flex flex-col items-center space-y-4">
                      <span className="loader border-4 border-t-teal-500 border-[hsl(var(--muted))] rounded-full w-10 h-10 animate-spin"></span>
                      <span className="text-teal-500 font-bold uppercase tracking-widest text-xs">
                        Encrypting...
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="p-4 bg-white/5 rounded-2xl mb-4 shadow-sm border border-white/5">
                        <UploadCloud className="w-8 h-8 text-teal-400" />
                      </div>
                      <div className="flex flex-col items-center justify-center text-center px-2 sm:px-6 w-full min-w-0">
                        <p className="text-sm font-bold text-white break-words w-full">
                          <span className="text-teal-400 hover:underline">
                            Click to upload
                          </span>{" "}
                          or drag and drop
                        </p>
                        <p className="text-[11px] text-white/40 mt-2 font-bold tracking-wide w-full px-2 break-words text-balance text-center">
                          {formData.listingCategory === "e-book" ? "PDF, EPUB, or ZIP (Max 500MB)" : "ZIP, PDF, JSON or Code Files (Max 500MB)"}
                        </p>
                      </div>
                    </>
                  )}
                  <input
                    type="file"
                    accept=".zip,.pdf,.epub,.json,.txt,.js,.ts,.py,.html,.css,.md,.csv,.sql"
                    ref={fileInputRef}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file && file.type === "application/pdf") {
                        const reader = new FileReader();
                        reader.readAsArrayBuffer(file);
                        reader.onload = () => {
                          try {
                            const arr = new Uint8Array(reader.result as ArrayBuffer);
                            const decoder = new TextDecoder("utf-8", { fatal: false });
                            let str = "";
                            // Read up to 5MB to handle most PDFs (catalogs are usually at the end)
                            if (arr.length < 5000000) {
                              str = decoder.decode(arr);
                            } else {
                              str = decoder.decode(arr.slice(0, 1000000)) + decoder.decode(arr.slice(arr.length - 1000000));
                            }
                            
                            const match = str.match(/\/Type\s*\/Pages[\s\S]*?\/Count\s+(\d+)/);
                            if (match && parseInt(match[1]) > 0) {
                              setFormData(prev => ({...prev, pageCount: parseInt(match[1])}));
                            } else {
                              const pageMatches = str.match(/\/Type\s*\/Page\b/g);
                              if (pageMatches && pageMatches.length > 0) {
                                setFormData(prev => ({...prev, pageCount: pageMatches.length}));
                              }
                            }
                          } catch (err) {
                            console.error("PDF auto-extract failed", err);
                          }
                        };
                      }
                      handleUploadFile({
                        event: e,
                        updateFileState: setProductFile,
                        setLoading: setFileLoading,
                        updateFormData: setFormData,
                        updateErrors: setErrors,
                      });
                    }}
                    className="hidden"
                  />
                </div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-56 p-6 rounded-3xl border border-white/10 bg-white/5 flex flex-col justify-center items-center text-center relative overflow-hidden group/file"
                >
                  <div className="absolute inset-0 bg-teal-500/5 opacity-0 group-hover/file:opacity-100 transition-opacity" />
                  <div className="bg-teal-500/10 p-5 rounded-2xl text-teal-500 mb-4 ring-1 ring-teal-500/20">
                    <FileCode2 className="w-10 h-10" />
                  </div>
                  <p className="font-bold text-sm text-white truncate max-w-[200px] mb-2">
                    {formData?.product_files?.filename ||
                      productFile?.filename ||
                      productFile?.name}
                  </p>
                  <p className="text-[10px] uppercase tracking-widest text-teal-500 font-black flex items-center gap-1.5">
                    <CheckCircle2 size={12} strokeWidth={3} /> Encrypted & Ready
                  </p>
                  <p className="text-[9px] uppercase tracking-widest text-white/30 font-black mt-2">
                    500MB Limit Verified
                  </p>
                  <button
                    onClick={() =>
                      handleRemoveFile({
                        updateFileState: setProductFile,
                        updateFormData: setFormData,
                      })
                    }
                    className="absolute top-4 right-4 p-2 bg-white/10 hover:bg-red-500 hover:text-white text-white/50 rounded-full transition-colors shadow-sm ring-1 ring-white/10 border-none"
                  >
                    <X size={16} strokeWidth={3} />
                  </button>
                </motion.div>
              )}
              <p className="w-full text-wrap break-words text-xs text-white/50 mt-5 font-bold tracking-wide uppercase leading-relaxed opacity-80 pl-2">
                Files are instantly secured and only delivered upon payment
                completion.
              </p>
              {errors.product_files && (
                <p className="text-xs text-red-500 mt-2 font-bold pl-2">{errors.product_files}</p>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 4: Storefront Extras — "What You'll Get" is available for every
            product (it's what the product page's "What's included" list renders
            from); the preview file and "Who is this for?" qualifiers stay eBook-only
            since only the eBook detail page consumes them. */}
        {(() => {
          const isEbook = formData.listingCategory === "e-book";
          const completedCount = [
            !isEbook || !!formData.preview_file,
            !!(formData.whatsInside?.length > 0),
            !isEbook || !!(formData.qualifiers?.forYou?.length > 0),
          ].filter(Boolean).length;
          const totalCount = isEbook ? 3 : 1;
          return (
          <section className="bg-white/[0.02] p-6 md:p-8 rounded-[2rem] border border-white/5 shadow-2xl relative overflow-hidden backdrop-blur-xl group mt-8">
            <div className="absolute top-0 left-0 w-1.5 h-full bg-gradient-to-b from-violet-400 to-fuchsia-500/50" />
            <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
              <h3 className="text-xl font-black text-white flex items-center gap-3 tracking-wide uppercase">
                {isEbook ? (
                  <BookOpen className="w-5 h-5 text-violet-400" />
                ) : (
                  <ListChecks className="w-5 h-5 text-violet-400" />
                )} Help Buyers Decide
              </h3>
              <div className="flex items-center gap-2">
                <div className="h-2 w-24 bg-white/10 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-violet-500 transition-all duration-300"
                    style={{ width: `${(completedCount / totalCount) * 100}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-violet-400">
                  {completedCount}/{totalCount} Completed
                </span>
              </div>
            </div>

            <p className="text-sm text-white/50 mb-8 font-medium max-w-2xl leading-relaxed break-words whitespace-normal w-full">
              Add a few details to help buyers understand your {isEbook ? "eBook" : "product"} before purchasing. <strong className="text-white/80">Optional.</strong>
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-8 relative z-10">
              {/* PREVIEW FILE */}
              {isEbook && (
              <div className="md:col-span-2 group min-w-0">
                <label className="text-xs font-bold tracking-widest mb-3 text-white/70 uppercase flex items-center gap-2 flex-wrap">
                  Free Preview File (Optional)
                </label>
                <p className="text-xs text-white/40 mb-4 leading-relaxed break-words whitespace-normal w-full">
                  Upload a 3–10 page preview so buyers can preview your eBook before purchasing.
                </p>
                
                {!previewFile && !formData?.preview_file?.url ? (
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragPreviewFile(true);
                    }}
                    onDragLeave={() => setIsDragPreviewFile(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragPreviewFile(false);
                      const file = e.dataTransfer.files?.[0];
                      if (!file) return;
                      if (file.size > 10 * 1024 * 1024) {
                        toast.error("Preview file must be less than 10MB");
                        return;
                      }
                      handleUploadFile({
                        event: { target: { files: e.dataTransfer.files } },
                        updateFileState: setPreviewFile,
                        setLoading: setPreviewFileLoading,
                        updateFormData: (fn) => setFormData((prev) => ({ ...prev, preview_file: fn(prev).product_files })), // Hijack updateFormData to save to preview_file instead
                        updateErrors: (fn) => { const next = fn({}); if (next?.product_files) toast.error(next.product_files); },
                        allowedFileTypes: ["application/pdf"],
                      });
                    }}
                    onClick={() => previewFileInputRef.current?.click()}
                    className={`relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 ${
                      isDragPreviewFile
                        ? "border-violet-500 bg-violet-500/10 scale-[1.02]"
                        : "border-white/10 bg-white/[0.03] hover:bg-white/[0.08]"
                    }`}
                  >
                    {previewFileLoading ? (
                      <div className="flex flex-col items-center space-y-4">
                        <span className="loader border-4 border-t-violet-500 border-[hsl(var(--muted))] rounded-full w-8 h-8 animate-spin"></span>
                        <span className="text-violet-500 font-bold uppercase tracking-widest text-xs">
                          Uploading...
                        </span>
                      </div>
                    ) : (
                      <>
                        <div className="flex flex-col items-center justify-center text-center px-2 sm:px-6 w-full min-w-0">
                          <p className="text-sm font-bold text-white break-words w-full">
                            <span className="text-violet-400 hover:underline">
                              Click to upload preview
                            </span>{" "}
                            or drag and drop
                          </p>
                          <p className="text-[11px] text-white/40 mt-1 font-bold tracking-wide w-full px-2 break-words text-balance text-center">
                            PDF only (Max 10MB)
                          </p>
                        </div>
                      </>
                    )}
                    <input
                      type="file"
                      accept=".pdf"
                      ref={previewFileInputRef}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          if (file.size > 10 * 1024 * 1024) {
                            toast.error("Preview file must be less than 10MB");
                            if (previewFileInputRef.current) previewFileInputRef.current.value = "";
                            return;
                          }
                          handleUploadFile({
                            event: e,
                            updateFileState: setPreviewFile,
                            setLoading: setPreviewFileLoading,
                            updateFormData: (fn) => setFormData((prev) => ({ ...prev, preview_file: fn(prev).product_files })),
                            updateErrors: (fn) => { const next = fn({}); if (next?.product_files) toast.error(next.product_files); },
                            allowedFileTypes: ["application/pdf"],
                          });
                          if (previewFileInputRef.current) previewFileInputRef.current.value = "";
                        }
                      }}
                      className="hidden"
                    />
                  </div>
                ) : (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="h-24 px-6 rounded-2xl border border-violet-500/30 bg-violet-500/5 flex items-center justify-between relative overflow-hidden group/file"
                  >
                    <div className="flex items-center gap-4">
                      <div className="bg-violet-500/20 p-3 rounded-xl text-violet-400 ring-1 ring-violet-500/30">
                        <BookOpen className="w-6 h-6" />
                      </div>
                      <div>
                        <p className="font-bold text-sm text-white truncate max-w-[200px] mb-1">
                          {formData?.preview_file?.filename ||
                            previewFile?.filename ||
                            previewFile?.name}
                        </p>
                        <p className="text-[9px] uppercase tracking-widest text-violet-400 font-black flex items-center gap-1.5">
                          <CheckCircle2 size={10} strokeWidth={3} /> Uploaded
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setPreviewFile(null);
                        setFormData(prev => ({ ...prev, preview_file: null }));
                      }}
                      className="p-2 bg-white/10 hover:bg-red-500 hover:text-white text-white/50 rounded-full transition-colors shadow-sm ring-1 ring-white/10 border-none"
                    >
                      <X size={16} strokeWidth={3} />
                    </button>
                  </motion.div>
                )}
              </div>
              )}

              {/* WHATS INSIDE */}
              <div className={`md:col-span-2 group min-w-0 ${isEbook ? "border-t border-white/10 pt-8 mt-2" : ""}`}>
                <div className="flex flex-col md:flex-row gap-8">
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex justify-between items-end mb-3">
                      <label className="text-xs font-bold tracking-widest text-white/70 uppercase flex items-center gap-2 flex-wrap">
                        What You'll Get
                      </label>
                      <span className="text-[10px] uppercase font-bold text-violet-400 bg-violet-500/10 px-2 py-0.5 rounded-md">
                        {(formData.whatsInside || []).length}/4 Max
                      </span>
                    </div>
                    <p className="text-xs text-white/40 mb-4 leading-relaxed break-words whitespace-normal w-full">
                      Highlight 3-4 things buyers will get from this {isEbook ? "eBook" : "product"}.
                    </p>
                    
                    {renderChipList(formData.whatsInside, removeWhatsInsideItem, "", "violet")}
                    
                    <div className="flex gap-2 mt-2">
                      <Input
                        type="text"
                        value={whatsInsideDraft}
                        onChange={(e) => setWhatsInsideDraft(e.target.value)}
                        disabled={(formData.whatsInside || []).length >= 4}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addWhatsInsideItem();
                          }
                        }}
                        placeholder={
                          (formData.whatsInside || []).length >= 4
                            ? "Maximum 4 items added"
                            : "e.g. 50+ Printable Worksheets"
                        }
                        className="flex-1 min-w-0 px-4 py-2.5 h-11 border border-white/10 rounded-xl bg-white/[0.03] text-white focus:bg-white/10 focus:border-violet-400/40 focus:outline-none focus:ring-4 focus:ring-violet-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                      <button
                        type="button"
                        onClick={addWhatsInsideItem}
                        disabled={(formData.whatsInside || []).length >= 4}
                        className="shrink-0 flex items-center gap-1.5 px-4 h-11 rounded-xl bg-violet-500/15 border border-violet-500/25 hover:bg-violet-500/25 hover:border-violet-400/40 text-violet-100 font-bold text-sm transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:bg-violet-500/15"
                      >
                        <Plus size={16} strokeWidth={3} /> Add
                      </button>
                    </div>
                  </div>
                  
                  {/* FOR YOU IF */}
                  {isEbook && (
                  <div className="flex-1 min-w-0 w-full">
                    <div className="flex justify-between items-end mb-3">
                      <label className="text-xs font-bold tracking-widest text-white/70 uppercase flex items-center gap-2 flex-wrap">
                        Who is this for?
                      </label>
                      <span className="text-[10px] uppercase font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                        {(formData.qualifiers?.forYou || []).length}/4 Max
                      </span>
                    </div>
                    <p className="text-xs text-white/40 mb-4 leading-relaxed break-words whitespace-normal w-full">
                      Help buyers qualify themselves quickly.
                    </p>
                    
                    {renderChipList(formData.qualifiers?.forYou, removeForYouItem, "", "emerald")}
                    
                    <div className="flex gap-2 mt-2">
                      <Input
                        type="text"
                        value={forYouDraft}
                        onChange={(e) => setForYouDraft(e.target.value)}
                        disabled={(formData.qualifiers?.forYou || []).length >= 4}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addForYouItem();
                          }
                        }}
                        placeholder={
                          (formData.qualifiers?.forYou || []).length >= 4
                            ? "Maximum 4 items added"
                            : "e.g. Beginners, content creators, students, marketers..."
                        }
                        className="flex-1 min-w-0 px-4 py-2.5 h-11 border border-white/10 rounded-xl bg-white/[0.03] text-white focus:bg-white/10 focus:border-emerald-400/40 focus:outline-none focus:ring-4 focus:ring-emerald-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      />
                      <button
                        type="button"
                        onClick={addForYouItem}
                        disabled={(formData.qualifiers?.forYou || []).length >= 4}
                        className="shrink-0 flex items-center gap-1.5 px-4 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/25 hover:bg-emerald-500/25 hover:border-emerald-400/40 text-emerald-100 font-bold text-sm transition-all hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:bg-emerald-500/15"
                      >
                        <Plus size={16} strokeWidth={3} /> Add
                      </button>
                    </div>
                  </div>
                  )}
                </div>
              </div>
            </div>
          </section>
          );
        })()}
      </div>
    </motion.div>
  );
};
