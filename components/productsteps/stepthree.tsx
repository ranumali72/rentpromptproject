"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Input } from "../ui/input";
import Select from "react-select";
import Image from "next/image";
import axios from "axios";
import {
  handleRemoveFile,
  handleUploadFile,
} from "@/app/utils/fileuploadhelper";
import { X, UploadCloud, ImageIcon, FileCode2, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

export const Step3 = ({ prevStep, formData, setFormData }) => {
  const [images, setImages] = useState(formData.images || []);
  const [loading, setLoading] = useState(false);
  const [fileLoading, setFileLoading] = useState(false);

  const [productFile, setProductFile] = useState(formData?.product_files || null);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);
  const ImageRef = useRef(null);

  const [isDragImg, setIsDragImg] = useState(false);
  const [isDragFile, setIsDragFile] = useState(false);

  const [productCategory, setProductCategory] = useState([]);
  const [productCategories, setProductCategories] = useState([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await axios.get(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/category?limit=0`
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

  const handleProductChange = (selectedOption) => {
    setProductCategory(selectedOption || null);
    setFormData((prev) => ({
      ...prev,
      productCategory: selectedOption,
      productCategoryLabel: selectedOption ? selectedOption?.label : "",
    }));
  };

  useEffect(() => {
    if (formData.productCategory && productCategories.length > 0) {
      const selectedCategory = productCategories.find(
        (cat) =>
          cat.id ===
          (typeof formData.productCategory === "object"
            ? formData.productCategory.id
            : formData.productCategory)
      );
      if (selectedCategory) {
        setProductCategory(selectedCategory);
      }
    }
  }, [formData.productCategory, productCategories]);

  const handleFileChange = async (e) => {
    const files = e.target.files;
    if (!files || files.length === 0) {
      setErrors({ images: "No files selected." });
      return;
    }
    if (formData?.images?.length >= 4) {
      setErrors({ images: "You have already uploaded 4 images." });
      if (e.target.value !== undefined) e.target.value = "";
      return;
    }
    if (formData?.images?.length + files.length > 4) {
      setErrors({ images: "You can only upload up to 4 images in total." });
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
            {
              method: "POST",
              credentials: "include",
              body: fileFormData,
            }
          );

          const mediaData = await mediaRes.json();
          if (mediaRes.ok && mediaData?.doc?.id) {
            uploadedImages.push({
              id: mediaData?.doc?.id,
              image: mediaData?.doc?.url,
              filename: mediaData?.doc?.filename,
            });
          } else {
            throw new Error("Failed to upload an image.");
          }
        }

        if (uploadedImages.length > 0) {
          setFormData((prevData) => ({
            ...prevData,
            images: [...(prevData.images || []), ...uploadedImages],
          }));
          setErrors({ images: "" });
        } else {
          setErrors({ images: "No images were uploaded." });
        }
      } catch (error) {
        console.error("Image upload error:", error);
        setErrors({ images: "Media upload failed." });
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
      className="rounded-lg mx-auto text-gray-100 w-full max-w-full"
    >
      <div className="mb-8 border-b border-[hsl(var(--border))]/50 pb-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={prevStep}
            className="flex items-center justify-center w-10 h-10 rounded-full bg-[hsl(var(--muted))] hover:bg-[hsl(var(--primary))]/20 hover:text-[hsl(var(--primary))] transition-colors border border-[hsl(var(--border))]"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
          </button>
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[hsl(var(--card-foreground))]">
              Media & Files
            </h2>
            <p className="text-sm md:text-base text-[hsl(var(--muted-foreground))] mt-1 font-medium">
              Upload engaging visuals and attach your secure delivery file.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-8">
        <div className="group">
          <label className="block text-sm font-semibold mb-2 text-[hsl(var(--card-foreground))]">
            Select a Sub-category
          </label>
          <Select
            options={productCategories}
            className="w-full text-base rounded-lg"
            getOptionLabel={(e) => e.label}
            getOptionValue={(e) => String(e.id)}
            value={productCategory}
            onChange={handleProductChange}
            isLoading={productCategories.length === 0}
            placeholder="Choose the closest match..."
            styles={{
                control: (base, state) => ({
                  ...base,
                  backgroundColor: "hsl(var(--card) / 0.3)",
                  color: "hsl(var(--card-foreground))",
                  borderColor: state.isFocused ? "hsl(var(--primary))" : "hsl(var(--border))",
                  borderRadius: "0.75rem",
                  padding: "0.25rem",
                  boxShadow: state.isFocused ? "0 0 0 2px hsl(var(--primary) / 0.2)" : "none",
                  transition: "all 0.2s ease",
                  "&:hover": { borderColor: "hsl(var(--primary) / 0.5)" }
                }),
                singleValue: (base) => ({ ...base, color: "hsl(var(--card-foreground))", fontWeight: 500 }),
                menu: (base) => ({
                  ...base, backgroundColor: "hsl(var(--card))", border: "1px solid hsl(var(--border))",
                  borderRadius: "0.75rem", overflow: "hidden", boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.3)",
                }),
                option: (base, state) => ({
                  ...base, backgroundColor: state.isFocused ? "hsl(var(--primary) / 0.1)" : "transparent",
                  color: state.isFocused ? "hsl(var(--primary))" : "hsl(var(--card-foreground))",
                  cursor: "pointer", fontWeight: state.isFocused ? 600 : 400,
                  "&:hover": { backgroundColor: "hsl(var(--primary) / 0.1)", color: "hsl(var(--primary))" }
                }),
              }}
          />
        </div>

        <div className="group">
          <div className="flex justify-between items-end mb-2">
            <label className="block text-sm font-semibold text-[hsl(var(--card-foreground))]">
              Upload Media / Screenshots <span className="text-red-500">*</span>
            </label>
            <span className="text-xs text-muted-foreground font-medium">Max 4 images</span>
          </div>
          
          <div
            onDragOver={(e) => { e.preventDefault(); setIsDragImg(true); }}
            onDragLeave={() => setIsDragImg(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragImg(false);
              handleFileChange({ target: { files: e.dataTransfer.files } });
            }}
            onClick={() => ImageRef.current?.click()}
            className={`relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 ${
              isDragImg ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10 scale-[1.02]" : "border-[hsl(var(--border))] bg-[hsl(var(--card))]/30 hover:bg-[hsl(var(--muted))]"
            }`}
          >
            {loading ? (
              <div className="flex flex-col items-center">
                <span className="loader border-4 border-t-[hsl(var(--primary))] border-[hsl(var(--muted))] rounded-full w-10 h-10 animate-spin mb-3"></span>
                <span className="text-[hsl(var(--muted-foreground))] font-medium">Uploading media...</span>
              </div>
            ) : (
              <>
                <div className="p-4 bg-[hsl(var(--card))] rounded-full mb-3 shadow-sm">
                  <ImageIcon className="w-8 h-8 text-[hsl(var(--primary))]" />
                </div>
                <div className="flex flex-col items-center text-center px-4">
                  <p className="text-base font-semibold text-[hsl(var(--card-foreground))]">
                    <span className="text-[hsl(var(--primary))]">Click to wrap</span> or drag and drop
                  </p>
                  <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
                    SVG, PNG, JPG (800x400px recommended)
                  </p>
                </div>
              </>
            )}
            <input type="file" ref={ImageRef} accept="image/*" multiple onChange={handleFileChange} className="hidden" />
          </div>
          {errors.images && <p className="mt-2 text-sm text-red-500 font-medium">{errors.images}</p>}

          {/* Image Preview Area */}
          {formData?.images?.length > 0 && (
            <div className="mt-4 flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
              {formData.images.map((img, index) => (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  key={index}
                  className="relative flex-none w-32 h-32 rounded-xl overflow-hidden border-2 border-[hsl(var(--border))] shadow-sm group hover:border-[hsl(var(--primary))] transition-colors"
                >
                  <Image src={img?.url || img?.image} alt="Uploaded preview" className="w-full h-full object-cover" width={128} height={128} />
                  <button
                    onClick={(e) => { e.stopPropagation(); removeImages(index); }}
                    className="absolute top-2 right-2 bg-black/60 backdrop-blur-md text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-red-500 hover:scale-110"
                  >
                    <X size={14} strokeWidth={3} />
                  </button>
                  {index === 0 && (
                     <div className="absolute bottom-0 left-0 right-0 bg-black/60 backdrop-blur-md p-1.5 text-center">
                        <span className="text-[10px] uppercase font-bold tracking-wider text-white">Thumbnail</span>
                     </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div className="group pb-6">
          <label className="block text-sm font-semibold mb-2 text-[hsl(var(--card-foreground))]">
            Secure Delivery File <span className="text-red-500">*</span>
          </label>
          
          {!productFile && !formData?.product_files?.url ? (
             <div
               onDragOver={(e) => { e.preventDefault(); setIsDragFile(true); }}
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
               className={`relative flex flex-col items-center justify-center w-full h-40 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-300 ${
                 isDragFile ? "border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/10 scale-[1.02]" : "border-[hsl(var(--border))] bg-[hsl(var(--card))]/30 hover:bg-[hsl(var(--muted))]"
               }`}
             >
               {fileLoading ? (
                 <div className="flex flex-col items-center">
                   <span className="loader border-4 border-t-[hsl(var(--primary))] border-[hsl(var(--muted))] rounded-full w-10 h-10 animate-spin mb-3"></span>
                   <span className="text-[hsl(var(--muted-foreground))] font-medium">Encrypting and uploading file...</span>
                 </div>
               ) : (
                 <>
                   <div className="p-4 bg-[hsl(var(--card))] rounded-full mb-3 shadow-sm">
                     <UploadCloud className="w-8 h-8 text-[hsl(var(--primary))]" />
                   </div>
                   <div className="flex flex-col items-center text-center px-4">
                     <p className="text-base font-semibold text-[hsl(var(--card-foreground))]">
                       <span className="text-[hsl(var(--primary))]">Click to upload</span> or drag and drop
                     </p>
                     <p className="text-sm text-[hsl(var(--muted-foreground))] mt-1">
                       ZIP, PDF, or related asset files
                     </p>
                   </div>
                 </>
               )}
               <input type="file" ref={fileInputRef} onChange={(e) => handleUploadFile({ event: e, updateFileState: setProductFile, setLoading: setFileLoading, updateFormData: setFormData, updateErrors: setErrors })} className="hidden" />
             </div>
          ) : (
             <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 rounded-xl border border-[hsl(var(--border))] bg-[hsl(var(--card))]/50 flex items-center justify-between">
                <div className="flex items-center gap-4 overflow-hidden">
                   <div className="bg-[hsl(var(--primary))]/10 p-3 rounded-lg text-[hsl(var(--primary))] shrink-0">
                      <FileCode2 className="w-6 h-6" />
                   </div>
                   <div className="overflow-hidden">
                      <p className="font-semibold text-sm text-[hsl(var(--card-foreground))] truncate max-w-xs sm:max-w-md">
                         {formData?.product_files?.filename || productFile?.filename || productFile?.name}
                      </p>
                      <p className="text-xs text-green-500 font-bold flex items-center gap-1 mt-1">
                         <CheckCircle2 size={12}/> Securely attached
                      </p>
                   </div>
                </div>
                <button 
                  onClick={() => handleRemoveFile({ updateFileState: setProductFile, updateFormData: setFormData })}
                  className="p-2 ml-4 hover:bg-red-500 hover:text-white text-muted-foreground rounded-full transition-colors shrink-0 bg-[hsl(var(--card))]"
                >
                   <X size={16} strokeWidth={2.5}/>
                </button>
             </motion.div>
          )}

          {errors.product_files && <p className="mt-2 text-sm text-red-500 font-medium">{errors.product_files}</p>}
          <p className="text-sm text-[hsl(var(--muted-foreground))] mt-3 font-medium flex items-center gap-1.5">
            This file will only be accessible to buyers who have successfully purchased your product.
          </p>
        </div>
      </div>
    </motion.div>
  );
};
