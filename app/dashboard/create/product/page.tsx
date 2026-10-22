"use client";

import React, { useEffect, useState } from "react";
import { track } from "@/lib/analytics";
import { sanitizeRichText } from "@/lib/sanitizeHtml";
import { useRouter, useSearchParams } from "next/navigation";
import dynamic from "next/dynamic";
import TopHeader from "@/components/ui/topheader";
import { ProductCreateRouteSkeleton } from "@/components/ui/dashboard/routeSkeletons";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { ImageIcon, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useUser } from "@/app/context/UserContext";
import { Loader2 } from "lucide-react";
import ConfirmationModal from "@/components/ui/dashboard/confirmdelete";

const Step1 = dynamic(
  () => import("@/components/productsteps/stepfirst").then((mod) => mod.Step1),
  { ssr: false },
);
const Step2 = dynamic(
  () => import("@/components/productsteps/steptwo").then((mod) => mod.Step2),
  { ssr: false },
);

const LivePreviewCard = ({
  formData,
  onSave,
  onPublish,
  loading,
  isSubmitting,
  id,
}) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    if (formData.images && formData.images.length > 0) {
      if (currentImageIndex >= formData.images.length) {
        setCurrentImageIndex(formData.images.length - 1);
      }
    } else {
      setCurrentImageIndex(0);
    }
  }, [formData.images, currentImageIndex]);

  const handlePrevImage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) =>
      prev > 0 ? prev - 1 : formData.images.length - 1
    );
  };

  const handleNextImage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentImageIndex((prev) =>
      prev < formData.images.length - 1 ? prev + 1 : 0
    );
  };

  const hasDescription =
    formData.description &&
    formData.description.replace(/<(.|\n)*?>/g, "").trim().length > 0;

  const hasDiscount =
    formData.discountedPrice !== "" &&
    formData.discountedPrice !== null &&
    formData.discountedPrice !== undefined &&
    Number(formData.discountedPrice) >= 0 &&
    Number(formData.discountedPrice) < Number(formData.price || 0);
  const discountPercentage = hasDiscount
    ? Math.round(
        ((Number(formData.price) - Number(formData.discountedPrice)) /
          Number(formData.price)) *
          100
      )
    : 0;

  const isReadyToPublish =
    formData.name &&
    hasDescription &&
    formData.price !== "" &&
    formData.price !== null &&
    formData.images.length > 0 &&
    formData.product_files &&
    // bundleType is required for bundle products
    (formData.listingCategory !== "bundle" || formData.bundleType);

  return (
    <div className="w-full flex-col transition-all duration-300 lg:rounded-[2rem] lg:border lg:border-white/10 lg:bg-white/[0.02] lg:backdrop-blur-2xl lg:shadow-xl">
      <div className="hidden lg:flex items-center gap-1.5 px-6 py-4 border-b border-white/5 bg-white/[0.01]">
        <div className="w-3 h-3 rounded-full bg-red-500/80 shadow-sm"></div>
        <div className="w-3 h-3 rounded-full bg-amber-500/80 shadow-sm"></div>
        <div className="w-3 h-3 rounded-full bg-green-500/80 shadow-sm"></div>
        <p className="ml-3 text-[10px] font-black text-white/40 uppercase tracking-widest">
          Live Preview
        </p>
      </div>

      <div className="hidden lg:block p-6 md:p-8">
        <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden bg-white/5 mb-6 relative shadow-inner border border-white/10 group">
          {formData.images && formData.images.length > 0 ? (
            <>
              <Image
                src={
                  formData.images[currentImageIndex]?.url ||
                  formData.images[currentImageIndex]?.image
                }
                alt="Preview"
                fill
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="object-cover w-full h-full relative z-10"
              />
              {formData.images.length > 1 && (
                <>
                  <button
                    onClick={handlePrevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm shadow-lg z-20"
                  >
                    <ChevronLeft size={20} strokeWidth={3} />
                  </button>
                  <button
                    onClick={handleNextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/80 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-all backdrop-blur-sm shadow-lg z-20"
                  >
                    <ChevronRight size={20} strokeWidth={3} />
                  </button>
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex gap-1.5 bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-sm z-20">
                    {formData.images.map((_, i) => (
                      <div
                        key={i}
                        className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                          currentImageIndex === i
                            ? "bg-emerald-400 w-3"
                            : "bg-white/40 hover:bg-white/80 cursor-pointer"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentImageIndex(i);
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
            </>
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white/20">
              <ImageIcon size={48} strokeWidth={1} />
              <span className="text-xs font-bold mt-2 uppercase tracking-widest">
                No Media
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-5">
          <span className="px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black border border-emerald-500/20 uppercase tracking-widest backdrop-blur-sm">
            {formData.listingCategory || "Category"}
          </span>
          {formData.listingCategory === "bundle" && formData.generationType && (
            <span className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-white/60 text-[10px] uppercase font-black tracking-widest">
              {formData.generationType}
            </span>
          )}
        </div>

        <h3 className="text-[22px] font-black text-white mb-2 leading-tight break-words whitespace-pre-wrap text-wrap">
          {formData.name || "Untitled Masterpiece"}
        </h3>

        {formData.description ? (
          <div className="live-preview-quill ql-snow mb-6 relative max-w-full overflow-hidden">
            <style>{`
              .live-preview-quill .ql-editor h1 {
                font-size: 2.75em !important;
                font-weight: 600 !important;
                margin-top: 0 !important;
                margin-bottom: 0.8888em !important;
                line-height: 1.11 !important;
                color: white !important;
              }
              .live-preview-quill .ql-editor h2 {
                font-size: 2em !important;
                font-weight: 600 !important;
                margin-top: 2em !important;
                margin-bottom: 1em !important;
                line-height: 1.3333 !important;
                color: white !important;
              }
              .live-preview-quill .ql-editor h3 {
                font-size: 1.75em !important;
                font-weight: 600 !important;
                margin-top: 1.6em !important;
                margin-bottom: 0.6em !important;
                line-height: 1.6 !important;
                color: white !important;
              }
              .live-preview-quill .ql-editor > :first-child {
                margin-top: 0 !important;
              }
              /* At 13px + 50%-opacity white (text-white/50 below), the
                 browser-default weight bump for <strong>/<b> is too subtle
                 to read as "bold" — force both a heavier weight and brighter
                 color so formatting actually reads in the mini preview. */
              .live-preview-quill .ql-editor strong,
              .live-preview-quill .ql-editor b {
                font-weight: 700 !important;
                color: rgba(255, 255, 255, 0.9) !important;
              }
              .live-preview-quill .ql-editor em,
              .live-preview-quill .ql-editor i {
                font-style: italic !important;
              }
              /* Fix code block overflow */
              .live-preview-quill .ql-editor pre.ql-syntax {
                max-width: 100% !important;
                overflow-x: auto !important;
                white-space: pre-wrap !important;
                word-wrap: break-word !important;
                background-color: rgba(255, 255, 255, 0.05) !important;
                padding: 1em !important;
                border-radius: 0.5rem !important;
              }
              /* Ensure lists are visible */
              .live-preview-quill .ql-editor ul, .live-preview-quill .ql-editor ol {
                padding-left: 1.5em !important;
              }
            `}</style>
            <div
              className="ql-editor text-[13px] font-medium text-white/50 leading-relaxed px-0 py-0"
              style={{ padding: 0 }}
              dangerouslySetInnerHTML={{ __html: sanitizeRichText(formData.description) }}
            />
          </div>
        ) : (
          <p className="text-[13px] font-medium text-white/50 mb-6 leading-relaxed break-words whitespace-pre-wrap text-wrap">
            Your breathtaking and engaging product description will seamlessly
            appear right here as you build it...
          </p>
        )}

        <div className="flex items-center justify-between border-t border-white/5 pt-6 mt-auto">
          <div className="flex flex-col gap-1.5">
            {hasDiscount && (
              <span className="self-start px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 text-[10px] font-black uppercase tracking-widest">
                {discountPercentage}% off
              </span>
            )}
            <div className="flex items-end gap-2">
              {hasDiscount && (
                <span className="text-sm font-bold text-white/40 line-through mb-1">
                  {parseFloat(formData.price || 0).toLocaleString("en-US", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 3,
                  })}
                </span>
              )}
              <div className="flex items-center gap-2">
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="coin"
                  width={24}
                  height={24}
                  className="object-contain drop-shadow-md"
                />
                <span className="text-2xl font-black text-white tracking-tight">
                  {parseFloat(
                    (hasDiscount ? formData.discountedPrice : formData.price) || 0
                  ).toLocaleString("en-US", {
                    minimumFractionDigits: 0,
                    maximumFractionDigits: 3,
                  })}
                </span>
                <span className="text-[10px] text-white/50 font-black tracking-widest mt-1 uppercase">
                  Credits
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-0 lg:p-6 lg:pt-0 flex flex-col gap-1 lg:gap-3">
        <div className="flex flex-row gap-2 lg:flex-col lg:gap-3">
          <button
            onClick={onPublish}
            disabled={isSubmitting || loading || !isReadyToPublish}
            className={`relative flex-1 lg:w-full py-2.5 lg:py-4 rounded-xl font-black text-[11px] lg:text-[13px] uppercase tracking-widest overflow-hidden transition-all duration-300 ${
              isReadyToPublish && !isSubmitting && !loading
                ? "bg-emerald-500 text-white shadow-[0_0_40px_rgba(16,185,129,0.3)] hover:shadow-[0_0_60px_rgba(16,185,129,0.5)] hover:-translate-y-1 hover:bg-emerald-400"
                : "bg-white/5 text-white/30 cursor-not-allowed"
            }`}
          >
            {isSubmitting
              ? "Publishing..."
              : id
                ? "Update & Go Live"
                : "Publish to Marketplace"}
          </button>

          {/* Save as Draft: only for new products or pending/denied — NOT for approved products */}
          {!(id && formData.approvedForSale === "approved") && (
            <button
              onClick={onSave}
              disabled={isSubmitting || loading}
              className="flex-1 lg:w-full py-2 lg:py-3.5 rounded-xl border border-white/10 bg-transparent text-white/70 font-bold text-[11px] lg:text-[13px] tracking-wide transition-all hover:bg-white/5 hover:text-white"
            >
              {loading ? "Saving Progress..." : "Save as Draft"}
            </button>
          )}
        </div>

        {!isReadyToPublish && (
          <p className="text-center text-[10px] text-amber-500/80 font-black tracking-widest uppercase lg:mt-1">
            Finish required fields to publish
          </p>
        )}
      </div>
    </div>
  );
};

export default function MultiStepForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("Id");

  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const STORAGE_KEY_FORM = "productFormData";
  const STORAGE_KEY_STEP = "productFormStep";

  const getStoredFormData = () => {
    if (typeof window === "undefined") return null;
    const savedData = localStorage.getItem(STORAGE_KEY_FORM);
    return savedData ? JSON.parse(savedData) : null;
  };

  const getStoredStep = () => {
    if (typeof window === "undefined") return 1;
    const savedStep = localStorage.getItem(STORAGE_KEY_STEP);
    return savedStep ? parseInt(savedStep, 10) : 1;
  };

  const [step, setStep] = useState(1);
  const { user: contextUser, isLoadingUser, refreshUser } = useUser();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  const confirmCancel = () => {
    localStorage.removeItem(STORAGE_KEY_FORM);
    localStorage.removeItem(STORAGE_KEY_STEP);
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else {
      router.push("/dashboard/products");
    }
  };

  useEffect(() => { track('PRODUCT_CREATE_STARTED', { source_page: '/dashboard/create/product' }) }, []);

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    generationType: "",
    bundleType: "",
    generationModel: null,
    price: 0,
    discountedPrice: "",
    category: "",
    images: [],
    user: null,
    affiliated_with: "",
    needsApproval: false,
    listingCategory: "",
    product_files: null,
    preview_file: null,
    productCategory: null,
    slug: "",
    // eBook-only storefront extras — see steptwo.tsx's "eBook Storefront
    // Details" section, shown only when listingCategory === "e-book".
    pageCount: null,
    verificationBadge: "",
    whatsInside: [],
    qualifiers: { forYou: [] },
  });

  useEffect(() => {
    if (isClient) {
      const savedFormData = getStoredFormData();
      const savedStep = getStoredStep();

      if (savedFormData && !id) setFormData(savedFormData);
      if (savedStep && !id) setStep(Math.min(savedStep, 2)); // Max 2 steps
    }
  }, [isClient, id]);

  useEffect(() => {
    if (isClient && !id) {
      localStorage.setItem(STORAGE_KEY_FORM, JSON.stringify(formData));
      localStorage.setItem(STORAGE_KEY_STEP, step.toString());
    }
  }, [formData, step, isClient, id]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        // Fresh /meapi through the shared UserContext query (on a full page load
        // this is the request the app already makes, not a second one).
        const freshUser = await refreshUser();
        if (!freshUser) throw new Error("Network response was not ok");
        const currentUserId = freshUser.id;
        setUser(freshUser);

        // Security check: If there's a stored draft belonging to a DIFFERENT user, purge it to prevent cross-account data leaking.
        const savedData = getStoredFormData();
        if (
          savedData &&
          savedData.user &&
          savedData.user !== currentUserId &&
          !id
        ) {
          localStorage.removeItem(STORAGE_KEY_FORM);
          localStorage.removeItem(STORAGE_KEY_STEP);
          setStep(1);
          setFormData({
            name: "",
            description: "",
            generationType: "",
            bundleType: "",
            generationModel: null,
            price: 0,
            discountedPrice: "",
            category: "",
            images: [],
            user: currentUserId,
            affiliated_with: "",
            needsApproval: false,
            listingCategory: "",
            product_files: null,
            preview_file: null,
            productCategory: null,
            slug: "",
            pageCount: null,
            verificationBadge: "",
            whatsInside: [],
            qualifiers: { forYou: [] },
          });
        } else {
          setFormData((prev) => ({ ...prev, user: currentUserId }));
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };
    fetchUserData();
  }, []);

  useEffect(() => {
    if (id) {
      // Editing: skip the "What are you sharing?" step and go straight to
      // product configuration. listingCategory is editable on Step 2 instead.
      setStep(2);
      const fetchProduct = async () => {
        try {
          const response = await fetch(
            `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products/product-detail/${id}`,
            {
              method: "GET",
              credentials: "include",
            },
          );

          if (response.ok) {
            const productData = await response.json();
            const product = productData.data;
            const productStatus =
              product.approvedForSale === "denied"
                ? "pending"
                : product.approvedForSale;

            setFormData((prev) => ({
              ...prev,
              listingCategory: product.listingCategory || "",
              slug: product.slug || "",
              name: product.name || "",
              generationType: product.generationType || "",
              bundleType: product.bundleType || "",
              generationModel: product.generationModel,
              description: product.description || "",
              price: product.price || 0,
              discountedPrice:
                typeof product.discountedPrice === "number" ? product.discountedPrice : "",
              category: product.category || "",
              images: product.images || [],
              affiliated_with: product.affiliated_with || "",
              productCategory: product.productCategory || "",
              needsApproval: product.needsApproval || false,
              product_files: product.product_files || null,
              preview_file: product.preview_file || null,
              approvedForSale: productStatus,
              pageCount: product.pageCount ?? null,
              verificationBadge: product.verificationBadge || "",
              whatsInside: Array.isArray(product.whatsInside) ? product.whatsInside : [],
              qualifiers: {
                forYou: Array.isArray(product.qualifiers?.forYou) ? product.qualifiers.forYou : [],
              },
            }));
          } else {
            toast.error("Failed to fetch product data.");
          }
        } catch (error) {
          toast.error("Error fetching product:", error);
        }
      };
      fetchProduct();
    } else {
      const savedFormData = getStoredFormData();
      if (savedFormData) setFormData(savedFormData);
      localStorage.removeItem(STORAGE_KEY_STEP);
      setStep(1);
    }
  }, [id]);

  const handleSave = async (isPublishing = false) => {
    if (isPublishing) setIsSubmitting(true);
    else setLoading(true);

    try {
      let currentErrors = {};
      let hasError = false;

      if (!formData.name?.trim()) {
        currentErrors.name = "Required";
        hasError = true;
      }
      
      const cleanDescription = formData.description ? formData.description.replace(/<(.|\n)*?>/g, "").trim() : "";
      if (!cleanDescription) {
        currentErrors.description = "Required";
        hasError = true;
      }
      
      if (formData.listingCategory === "bundle" && !formData.bundleType) {
        currentErrors.bundleType = "Required";
        hasError = true;
      }
      
      if (!formData.images || formData.images.length === 0) {
        currentErrors.images = "Required";
        hasError = true;
      }
      
      if (!formData.product_files) {
        currentErrors.product_files = "Required";
        hasError = true;
      }

      const priceVal = parseFloat(formData.price);
      if (!isNaN(priceVal) && priceVal > 0 && priceVal < 15) {
        currentErrors.price = "Price must be 0 (free) or at least 15 credits.";
        hasError = true;
      }

      if (hasError) {
        setFormErrors(currentErrors);
        toast.error("Please fill all the required fields.");
        if (isPublishing) setIsSubmitting(false);
        else setLoading(false);
        return;
      }

      setFormErrors({});

      const price = parseFloat(formData.price || 0);

      const productimg = formData.images
        .map((item) => {
          if (item.image && item.image.id) return { image: item.image.id };
          else if (item.id) return { image: item.id };
          return null;
        })
        .filter(Boolean);

      const productFile_id = formData.product_files?.id;
      const previewFile_id = formData.preview_file?.id;
      const productCategory_id =
        formData.productCategory?.id || formData.productCategory;

      // generationType stores the prompt type (e.g. text-to-image) for bundle+prompt products
      const { generationType, bundleType, ...restFormData } = formData;

      // Number input's value is always a string (same as price/discountedPrice
      // above) — coerce here rather than sending a raw string to a Payload
      // `number` field.
      const parsedPageCount = parseInt(formData.pageCount, 10);
      const pageCount =
        formData.pageCount === "" ||
        formData.pageCount === null ||
        formData.pageCount === undefined ||
        Number.isNaN(parsedPageCount)
          ? null
          : parsedPageCount;

      const dataToSend = {
        ...restFormData,
        price,
        pageCount,
        product_files: productFile_id,
        preview_file: previewFile_id || null,
        images: productimg,
        productCategory: productCategory_id,
        // Send generationType only when bundle type is prompts, otherwise null
        generationType:
          formData.listingCategory === "bundle" && bundleType === "prompts"
            ? generationType || null
            : null,
        bundleType:
          formData.listingCategory === "bundle" ? bundleType || null : null,
        // Only save generationModel for bundle+prompts products
        generationModel:
          formData.listingCategory === "bundle" && bundleType === "prompts"
            ? restFormData.generationModel || null
            : null,
      };

      let isUpdate = !!id;
      if (isUpdate) {
        if (!isPublishing) {
          // ── Save as Draft (only reachable for pending / denied products) ────
          // Approved products no longer show this button, so this path is safe.
          // Never trigger the bot; keep the current offline status as-is.
          dataToSend.needsApproval = false;
          dataToSend.approvedForSale = formData.approvedForSale; // pending or denied
        } else {
          // ── Update & Go Live ────────────────────────────────────────────────
          // Always reset to pending so the bot re-evaluates the updated content.
          dataToSend.needsApproval = true;
          dataToSend.approvedForSale = "pending";
        }
      } else {
        // New product: needsApproval true = publish now, false = save as draft
        dataToSend.needsApproval = isPublishing;
      }

      const method = isUpdate ? "PATCH" : "POST";
      const urlSegment = isUpdate ? `/${id}?depth=0` : "?depth=0";

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/products${urlSegment}`,
        {
          method,
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(dataToSend),
        },
      );

      if (!response.ok) throw new Error("Failed to save data");

      const result = await response.json();
      const productSlug = result?.doc?.slug;

      track(isPublishing || isUpdate ? 'PRODUCT_PUBLISHED' : 'PRODUCT_DRAFT_SAVED', {
        product_id: result?.doc?.id,
        is_update: !!isUpdate,
      });

      toast.success(
        isUpdate
          ? "Product Updated Successfully!"
          : isPublishing
            ? "Published Successfully!"
            : "Saved as Draft!",
      );

      if (isPublishing || isUpdate) {
        window.location.replace(
          `/dashboard/product/result?slug=${productSlug}`,
        );
      } else {
        window.location.replace("/dashboard/products");
      }

      localStorage.removeItem(STORAGE_KEY_FORM);
      localStorage.removeItem(STORAGE_KEY_STEP);
    } catch (error) {
      console.error("api error", error);
      toast.error("An error occurred while saving data.");
    } finally {
      if (isPublishing) setIsSubmitting(false);
      else setLoading(false);
    }
  };

  const totalSteps = 2;
  const nextStep = () => {
    if (step < totalSteps) setStep((prev) => prev + 1);
  };
  const prevStep = () => {
    if (step > 1) setStep((prev) => prev - 1);
  };

  // Before hydration (and in the server HTML) show the step-1 layout as a
  // skeleton rather than an empty page.
  if (!isClient) return <ProductCreateRouteSkeleton />;

  if (isLoadingUser) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-dash">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  if (!contextUser) {
    return (
      <div className="min-h-screen bg-dash w-full flex flex-col">
        <TopHeader user={null} title="Create Product" buttonName="Products" />
        <div className="flex-1" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-dash">
      <TopHeader user={user} title="Create Product" buttonName="Products" />

      <div
        className={`w-full flex flex-col gap-8 pt-6 pb-16 px-4 md:px-8 mt-2 mx-auto overflow-x-clip transition-all duration-500 ease-in-out ${step === 1 ? "max-w-4xl" : "lg:flex-row max-w-[1400px]"}`}
      >
        <div
          className={`w-full flex flex-col transition-all duration-500 min-w-0 ${step === 1 ? "px-4 md:px-8 lg:px-0" : "lg:flex-1"}`}
        >
          <div className="w-full relative">
            <div className="flex items-center gap-2 mb-8 px-2">
              {[1, 2].map((s) => (
                <div
                  key={s}
                  className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden shadow-inner border border-white/5"
                >
                  <motion.div
                    className="h-full bg-gradient-to-r from-[hsl(var(--primary))] to-purple-400"
                    initial={{ width: "0%" }}
                    animate={{ width: step >= s ? "100%" : "0%" }}
                    transition={{ duration: 0.6, ease: "easeInOut" }}
                  />
                </div>
              ))}
              <span className="text-xs text-white/50 ml-3 font-black tracking-widest uppercase whitespace-nowrap hidden sm:inline">
                Step {step} of 2
              </span>
              <span className="text-xs text-white/50 ml-2 font-black tracking-widest uppercase sm:hidden">
                {step} / 2
              </span>
              <button
                onClick={() => setIsCancelModalOpen(true)}
                className="ml-3 shrink-0 py-1.5 px-3 rounded-lg text-[11px] font-black uppercase tracking-widest border border-white/10 bg-white/[0.03] text-white/60 hover:bg-white/10 hover:text-white transition-colors"
              >
                Cancel
              </button>
            </div>

            <AnimatePresence mode="wait">
              {step === 1 && (
                <Step1
                  key="step1"
                  nextStep={nextStep}
                  formData={formData}
                  setFormData={setFormData}
                />
              )}
              {step === 2 && (
                <Step2
                  key="step2"
                  nextStep={nextStep}
                  prevStep={prevStep}
                  formData={formData}
                  setFormData={setFormData}
                  errors={formErrors}
                  setErrors={setFormErrors}
                  isEditing={!!id}
                />
              )}
            </AnimatePresence>
          </div>
        </div>

        {step > 1 && (
          <div className="w-full lg:w-[350px] xl:w-[400px] shrink-0 mx-auto fixed bottom-0 left-0 right-0 z-50 lg:z-30 lg:sticky lg:top-28 lg:self-start lg:mt-0 lg:pb-8 animate-in fade-in slide-in-from-bottom-8 lg:slide-in-from-right-8 duration-500 bg-[#0f0f13]/95 backdrop-blur-3xl border-t border-white/10 py-2 px-3 lg:p-0 lg:border-none lg:bg-transparent shadow-[0_-20px_50px_rgba(0,0,0,0.8)] lg:shadow-none">
            <LivePreviewCard
              formData={formData}
              onSave={() => handleSave(false)}
              onPublish={() => handleSave(true)}
              loading={loading}
              isSubmitting={isSubmitting}
              id={id}
            />
          </div>
        )}
      </div>

      <ConfirmationModal
        component="pro2nd"
        isOpen={isCancelModalOpen}
        onConfirm={confirmCancel}
        onCancel={() => setIsCancelModalOpen(false)}
        title="Confirm Cancel"
        message="Are you sure want to cancel? Your unsaved changes will be lost."
      />
    </div>
  );
}
