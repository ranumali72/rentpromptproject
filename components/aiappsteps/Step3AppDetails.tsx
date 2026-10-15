'use client'
import React, { useEffect, useRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { AlertCircle, Check, ChevronDown, GripVertical, Globe, Lock, Tag, UploadCloud, X, Loader2 } from 'lucide-react'
import NextImage from 'next/image'
import { isVideoUrl } from '@/lib/utils'

interface Category { id: string | number; value: string; label: string }
interface TagItem   { id: string | number; value: string; label: string }

interface Props {
  formData: {
    name: string; description: string
    images?: any[]; imageString?: string[]
    rappCreateType?: string; category: string; categoryValue?: string
    tags?: any[]; price: number; getprompt?: boolean; promptcost?: number
  }
  setFormData: React.Dispatch<React.SetStateAction<any>>
  onValidationChange: (valid: boolean) => void
  hasAttemptedSubmit?: boolean
  isEdit?: boolean
  isUploadingThumbnails?: boolean
  setIsUploadingThumbnails?: React.Dispatch<React.SetStateAction<boolean>>
}

const BACKEND = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL

const Field = ({ label, required, error, hint, children }: { label: string; required?: boolean; error?: string; hint?: string; children: React.ReactNode }) => (
  <div className="flex flex-col gap-1 w-full min-w-0">
    <Label className="text-sm font-semibold text-foreground">
      {label} {required && <span className="text-destructive">*</span>}
    </Label>
    {children}
    {hint && !error && <p className="text-xs text-muted-foreground break-words whitespace-normal">{hint}</p>}
    {error && <p className="flex items-center gap-1 text-xs text-destructive break-words whitespace-normal"><AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />{error}</p>}
  </div>
)

const Step3AppDetails: React.FC<Props> = ({ formData, setFormData, onValidationChange, hasAttemptedSubmit, isEdit, isUploadingThumbnails, setIsUploadingThumbnails }) => {
  const [categories, setCategories] = useState<Category[]>([])
  const [tags,       setTags]       = useState<TagItem[]>([])
  const [tagSearch,  setTagSearch]  = useState('')
  const [tagOpen,    setTagOpen]    = useState(false)
  const [tagDropUp,  setTagDropUp]  = useState(false)
  const tagRef = useRef<HTMLDivElement>(null)
  const [dragIdx,    setDragIdx]    = useState<number | null>(null)
  const dragItem = useRef<number | null>(null)
  const dragOver = useRef<number | null>(null)
  const [errors,     setErrors]     = useState<Record<string, string>>({})

  useEffect(() => {
    const hasType   = !!formData.rappCreateType
    const hasName   = formData.name.trim() !== ''
    const hasDesc   = formData.description.trim() !== ''
    const hasImages = (formData.imageString?.length ?? 0) > 0 || (formData.images?.length ?? 0) > 0
    onValidationChange(hasType && hasName && hasDesc && hasImages)
    if (hasAttemptedSubmit) {
      setErrors({
        name:        !hasName   ? 'App title is required.'               : '',
        description: !hasDesc   ? 'Description is required.'             : '',
        images:      !hasImages ? 'At least one thumbnail is required.'  : '',
      })
    }
  }, [formData.rappCreateType, formData.name, formData.description, formData.imageString, formData.images, hasAttemptedSubmit])

  useEffect(() => {
    const handler = (e: MouseEvent) => { if (tagRef.current && !tagRef.current.contains(e.target as Node)) setTagOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  useEffect(() => {
    Promise.all([
      fetch(`${BACKEND}/api/category/category-data`, { credentials: 'include' }).then((r) => r.json()),
      fetch(`${BACKEND}/api/tags/tag-data`, { credentials: 'include' }).then((r) => r.json()),
    ]).then(([catData, tagData]) => {
      setCategories(catData?.result?.docs || [])
      setTags(tagData?.result?.docs || [])
    }).catch(() => toast.error('Failed to load categories/tags'))
  }, [])

  const handleInput = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData((p: any) => ({ ...p, [name]: value }))
    setErrors((p) => ({ ...p, [name]: value.trim() ? '' : `${name === 'name' ? 'App title' : 'Description'} is required.` }))
  }

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files; if (!files?.length) return;
    
    const maxLimit = 4;
    const currentCount = formData.images?.length || 0;
    const allowedRemaining = maxLimit - currentCount;
    
    let filesToProcess = Array.from(files);
    if (files.length > allowedRemaining) {
      toast.error(`Maximum ${maxLimit} images allowed. Keeping first ${allowedRemaining}.`);
      filesToProcess = filesToProcess.slice(0, Math.max(0, allowedRemaining));
    }
    
    if (!filesToProcess.length) return;

    setIsUploadingThumbnails?.(true);

    try {
      const b64s = await Promise.all(
        filesToProcess.map(
          (f) =>
            new Promise<string>((res, rej) => {
              const r = new FileReader();
              r.onload = () => res(r.result as string);
              r.onerror = () => rej();
              r.readAsDataURL(f);
            })
        )
      );

      // Add temporary loading state
      const tempImages = b64s.map((b64) => ({ image: "", preview: b64, status: "uploading" }));
      
      setFormData((p: any) => ({
        ...p,
        images: [...(p.images || []), ...tempImages],
        imageString: [...(p.imageString || []), ...b64s],
      }));
      setErrors((p) => ({ ...p, images: '' }));

      const uploadedImages = [];
      
      // Upload each file immediately
      for (const file of filesToProcess) {
        const fd = new FormData();
        fd.append("file", file);
        const uploadRes = await fetch(`${BACKEND}/api/media`, {
          method: "POST",
          body: fd,
          credentials: "include",
        });
        if (!uploadRes.ok) {
          throw new Error("Failed to upload thumbnail");
        }
        const uploadData = await uploadRes.json();
        uploadedImages.push(uploadData.doc.id);
      }

      // Update state with actual doc IDs
      setFormData((p: any) => {
        const currentImages = [...(p.images || [])];
        // The last `uploadedImages.length` items in currentImages are our temporary ones
        const startIndex = currentImages.length - uploadedImages.length;
        for (let i = 0; i < uploadedImages.length; i++) {
          if (currentImages[startIndex + i]) {
            currentImages[startIndex + i] = {
              image: uploadedImages[i],
              preview: currentImages[startIndex + i].preview,
              status: "uploaded",
            };
          }
        }
        return { ...p, images: currentImages };
      });

    } catch (err: any) {
      toast.error(err.message || "Failed to process images.");
      // Rollback temporary images if there's an error
      setFormData((p: any) => {
        const currentImages = (p.images || []).filter((img: any) => img.status !== "uploading");
        const currentStrings = (p.imageString || []).slice(0, currentImages.length);
        return { ...p, images: currentImages, imageString: currentStrings };
      });
    } finally {
      setIsUploadingThumbnails?.(false);
    }
    
    e.target.value = '';
  }

  const removeImage = (idx: number) => setFormData((p: any) => ({ ...p, images: (p.images || []).filter((_: any, i: number) => i !== idx), imageString: (p.imageString || []).filter((_: any, i: number) => i !== idx) }))

  const toggleTag = (tag: TagItem) => {
    const cur: any[] = formData.tags || []
    const exists = cur.some((t) => (typeof t === 'object' ? t.id : t) === tag.id)
    setFormData((p: any) => ({ ...p, tags: exists ? cur.filter((t) => (typeof t === 'object' ? t.id : t) !== tag.id) : [...cur, { id: tag.id, value: tag.value, label: tag.label }] }))
  }
  const isTagSelected = (tag: TagItem) => (formData.tags || []).some((t: any) => (typeof t === 'object' ? t.id : t) === tag.id)
  const filteredTags = tags.filter((t) => t.label.toLowerCase().includes(tagSearch.toLowerCase()))

  const onDragStart = (e: React.DragEvent, idx: number) => { dragItem.current = idx; setDragIdx(idx); e.dataTransfer.effectAllowed = 'move'; setTimeout(() => (e.currentTarget as HTMLElement).classList.add('opacity-50'), 0) }
  const onDragOver = (e: React.DragEvent, idx: number) => { e.preventDefault(); dragOver.current = idx; e.currentTarget.classList.add('ring-2', 'ring-primary') }
  const onDragLeave = (e: React.DragEvent) => { e.currentTarget.classList.remove('ring-2', 'ring-primary') }
  const onDrop = (e: React.DragEvent, idx: number) => {
    e.preventDefault(); e.currentTarget.classList.remove('ring-2', 'ring-primary')
    const from = dragItem.current; const to = idx; if (from === null || from === to) return
    setFormData((p: any) => { const imgs = [...(p.imageString || [])]; const files = [...(p.images || [])]; [imgs[from], imgs[to]] = [imgs[to], imgs[from]]; if (files.length) [files[from], files[to]] = [files[to], files[from]]; return { ...p, imageString: imgs, images: files } })
    dragItem.current = null; dragOver.current = null; setDragIdx(null)
  }
  const onDragEnd = (e: React.DragEvent) => { (e.currentTarget as HTMLElement).classList.remove('opacity-50'); setDragIdx(null) }

  const isPublic = formData.rappCreateType === 'public'

  return (
    <div className="space-y-5">

      {/* ── Visibility selector — creation only; switching collections post-creation isn't supported ── */}
      {!isEdit && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5">
            <Label className="text-sm font-semibold text-foreground">Visibility</Label>
            <span className="text-destructive text-sm">*</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:gap-3">
            {[
              {
                value: 'public',
                icon: Globe,
                label: 'Public',
                subShort: 'Publicly accessible',
                sub: 'Publicly accessible after review.',
              },
              {
                value: 'private',
                icon: Lock,
                label: 'Private',
                subShort: 'Only accessible to you.',
                sub: 'Only accessible to you.',
              },
            ].map(({ value, icon: Icon, label, subShort, sub }) => {
              const active = formData.rappCreateType === value
              return (
                <button
                  key={value}
                  type="button"
                  onClick={() => setFormData((p: any) => ({ ...p, rappCreateType: value }))}
                  className={`flex w-full min-w-0 items-start gap-2 sm:gap-3 p-1.5 sm:p-2.5 rounded-xl border text-left transition-all duration-150 overflow-hidden ${
                    active
                      ? 'bg-background border-primary shadow-[0_0_16px_hsl(var(--primary)_/_0.12)]'
                      : 'bg-background border-border hover:border-primary/40'
                  }`}
                >
                  <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5 bg-secondary`}>
                    <Icon className={`w-3 h-3 sm:w-4 sm:h-4 ${active ? 'text-foreground' : 'text-muted-foreground'}`} />
                  </div>
                  <div className="min-w-0 flex-1 overflow-hidden">
                    <p className="text-xs sm:text-sm font-semibold text-foreground truncate">{label}</p>
                    <p
                      className="text-[10px] sm:text-xs text-muted-foreground mt-0.5 leading-snug sm:leading-relaxed line-clamp-2"
                      style={{ overflowWrap: 'anywhere', wordBreak: 'break-word' }}
                    >
                      <span className="md:hidden">{subShort}</span>
                      <span className="hidden md:inline">{sub}</span>
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
          {hasAttemptedSubmit && !formData.rappCreateType && (
            <p className="flex items-center gap-1 text-xs text-destructive">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> Please select an app visibility.
            </p>
          )}
        </div>
      )}


      <Field label="App Title" required error={hasAttemptedSubmit ? errors.name : ''} hint="Keep it short and descriptive (5–100 characters).">
        <Input name="name" value={formData.name} onChange={handleInput} placeholder="e.g. Blog Post Writer, Logo Generator…" maxLength={100} className="h-10 bg-background border-border focus:ring-1 focus:ring-foreground/30 focus:border-foreground/40" />
      </Field>

      <Field label="Description" required error={hasAttemptedSubmit ? errors.description : ''} hint="Describe what your app does and what output it produces (Max 500 characters).">
        <Textarea name="description" value={formData.description} onChange={handleInput} placeholder="Describe your app in detail…" maxLength={500} rows={4} className="bg-background border-border focus:ring-1 focus:ring-foreground/30 focus:border-foreground/40 resize-none break-words" style={{ overflow: 'hidden', resize: 'none' }} />
      </Field>

      {isPublic && (
        <Field label="Price per Run (Joules)" hint="Leave at 0 to make it free.">
          <div className="relative">
            <Input name="price" type="number" min={0} value={formData.price} onChange={(e) => setFormData((p: any) => ({ ...p, price: Number(e.target.value) }))} placeholder="0" className="h-10 pl-8 bg-background border-border focus:ring-1 focus:ring-foreground/30 focus:border-foreground/40" />
            <NextImage src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 -rotate-45 pointer-events-none" />
          </div>
        </Field>
      )}

      <Field label="Thumbnails" required error={hasAttemptedSubmit ? errors.images : ''} hint="Upload up to 4 images. Drag to reorder. First image is the cover. Use a 16:9 landscape image (e.g. 1280×720) for the best fit.">
        {!(formData.imageString?.length) ? (
          <label className="relative flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer bg-background hover:border-foreground/40 hover:bg-muted/10 transition-all group">
            <div className="p-2.5 rounded-xl bg-secondary border border-border mb-2 group-hover:border-primary/40 transition-colors"><UploadCloud className="w-5 h-5 text-muted-foreground" /></div>
            <p className="text-sm font-medium text-foreground"><span className="text-primary">Click to upload</span></p>
            <p className="text-xs text-muted-foreground mt-0.5">PNG, JPG, WEBP, or short WEBM/MP4 video — 16:9 landscape recommended, max 4</p>
            <input type="file" accept="image/*,video/webm,video/mp4" multiple onChange={handleFileUpload} className="hidden" />
          </label>
        ) : (
          <div className="space-y-2">
            <div className="flex flex-wrap gap-2">
              {(formData.imageString || []).map((b64: string, idx: number) => (
                <div key={idx} draggable onDragStart={(e) => onDragStart(e, idx)} onDragOver={(e) => onDragOver(e, idx)} onDragLeave={onDragLeave} onDrop={(e) => onDrop(e, idx)} onDragEnd={onDragEnd}
                  className="relative cursor-grab" style={{ width: 80, height: 80 }}>
                  <div className={`relative w-full h-full rounded-xl overflow-hidden border-2 transition-all ${dragIdx === idx ? 'border-primary/60 scale-105' : 'border-border'}`}>
                    {isVideoUrl(b64) ? (
                      <video src={b64} muted loop playsInline autoPlay className="absolute inset-0 w-full h-full object-cover" />
                    ) : (
                      <NextImage src={b64} alt={`thumb-${idx}`} fill className="object-cover" />
                    )}
                    {idx === 0 && <span className="absolute bottom-0 left-0 right-0 bg-primary/80 text-primary-foreground text-[9px] font-bold text-center py-0.5">COVER</span>}
                    <GripVertical className="absolute top-0.5 left-0.5 w-3.5 h-3.5 text-white drop-shadow" />
                    
                    {formData.images?.[idx]?.status === "uploading" && (
                      <div className="absolute inset-0 bg-background/50 flex items-center justify-center">
                        <Loader2 className="w-4 h-4 animate-spin" />
                      </div>
                    )}
                  </div>
                  <button onClick={() => removeImage(idx)} className="absolute -top-1.5 -right-1.5 z-10 w-5 h-5 rounded-full bg-status-danger text-destructive-foreground flex items-center justify-center shadow-sm"><X className="w-3 h-3" /></button>
                </div>
              ))}
              {(formData.imageString?.length ?? 0) < 4 && (
                <label className="flex items-center justify-center rounded-xl border-2 border-dashed border-border bg-secondary/30 cursor-pointer hover:border-primary/40 transition-all" style={{ width: 80, height: 80 }}>
                  <UploadCloud className="w-5 h-5 text-muted-foreground" />
                  <input type="file" accept="image/*,video/webm,video/mp4" multiple onChange={handleFileUpload} className="hidden" />
                </label>
              )}
            </div>
          </div>
        )}
      </Field>

      <Field label="Category" hint="Helps users discover your app.">
        <Select value={categories.find((c) => c.id === formData.category || c.value === formData.categoryValue)?.value || ''} onValueChange={(v) => { const cat = categories.find((c) => c.value === v); setFormData((p: any) => ({ ...p, category: cat?.id ?? '', categoryValue: v })) }}>
          <SelectTrigger className="h-10 bg-background border-border focus:ring-1 focus:ring-foreground/30"><SelectValue placeholder="Select a category…" /></SelectTrigger>
          <SelectContent>{categories.map((c) => <SelectItem key={String(c.id)} value={c.value}>{c.label}</SelectItem>)}</SelectContent>
        </Select>
      </Field>

      <Field label="Tags" hint="Add tags to improve discoverability.">
        <div ref={tagRef} className="relative">
          <button type="button" onClick={() => {
            if (!tagOpen && tagRef.current) {
              const rect = tagRef.current.getBoundingClientRect()
              const spaceBelow = window.innerHeight - rect.bottom
              const spaceAbove = rect.top
              setTagDropUp(spaceBelow < 260 && spaceAbove > spaceBelow)
            }
            setTagOpen((o) => !o)
          }}
            className="w-full min-h-10 flex items-center flex-wrap gap-1.5 rounded-md border border-border bg-background pl-3 pr-8 py-2 text-sm text-left focus:outline-none relative">
            {(formData.tags || []).length > 0 ? (
              (formData.tags || []).map((t: any) => (
                <span key={typeof t === 'object' ? t.id : t} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-background border border-foreground/20 text-foreground text-xs font-medium">
                  <Tag className="w-2.5 h-2.5" />{typeof t === 'object' ? t.label : t}
                  <button onClick={(e) => { e.stopPropagation(); toggleTag(tags.find((x) => x.id === (typeof t === 'object' ? t.id : t)) || t) }} className="ml-0.5 hover:text-destructive"><X className="w-2.5 h-2.5" /></button>
                </span>
              ))
            ) : <span className="text-muted-foreground">Select tags…</span>}
            <ChevronDown className={`w-4 h-4 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 transition-transform ${tagOpen ? 'rotate-180' : ''}`} />
          </button>
          {tagOpen && (
            <div className={`absolute left-0 right-0 z-50 rounded-xl border border-border bg-card shadow-lg py-1 max-h-52 overflow-hidden flex flex-col ${tagDropUp ? 'bottom-full mb-1.5' : 'top-full mt-1.5'}`}>
              <div className="px-2 pt-1.5 pb-1">
                <input type="text" value={tagSearch} onChange={(e) => setTagSearch(e.target.value)} placeholder="Search tags…" className="w-full h-8 px-2.5 rounded-lg border border-border bg-background text-sm text-foreground placeholder:text-muted-foreground focus:outline-none" />
              </div>
              <div className="overflow-y-auto no-scrollbar">
                {filteredTags.map((t) => (
                  <button key={String(t.id)} type="button" onClick={() => toggleTag(t)}
                    className={`w-full flex items-center justify-between px-3 py-2 text-sm text-left transition-colors ${isTagSelected(t) ? 'text-primary bg-primary/5' : 'text-foreground hover:bg-secondary/60'}`}>
                    <span className="flex items-center gap-2"><Tag className="w-3 h-3 text-muted-foreground flex-shrink-0" />{t.label}</span>
                    {isTagSelected(t) && <Check className="w-3.5 h-3.5 text-primary flex-shrink-0" />}
                  </button>
                ))}
                {filteredTags.length === 0 && <p className="text-xs text-muted-foreground text-center py-4">No tags found.</p>}
              </div>
            </div>
          )}
        </div>
      </Field>

      {isPublic && (
        <div className="space-y-3">
          <div className="flex items-start gap-3 p-3.5 rounded-xl border border-border bg-secondary/20">
            <div className="mt-0.5">
              <Checkbox id="getprompt" className="border-foreground/50 data-[state=checked]:border-primary" checked={formData.getprompt ?? false} onCheckedChange={(v) => setFormData((p: any) => ({ ...p, getprompt: Boolean(v), promptcost: v ? p.promptcost : 0 }))} />
            </div>
            <div>
              <label htmlFor="getprompt" className="text-sm font-semibold text-foreground cursor-pointer">Enable Get Prompt</label>
              <p className="text-xs text-muted-foreground mt-0.5">Allow users to purchase and view your prompt.</p>
            </div>
          </div>
          {formData.getprompt && (
            <Field label="Prompt Reveal Cost (Joules)" hint="Cost for users to purchase and reveal the prompt.">
              <div className="relative">
                <Input type="number" name="promptcost" min={0} value={formData.promptcost ?? 0} onChange={(e) => setFormData((p: any) => ({ ...p, promptcost: Number(e.target.value) || 0 }))} placeholder="e.g. 50" className="h-10 pl-8 bg-background border-border focus:ring-1 focus:ring-foreground/30" />
                <NextImage src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`} alt="J" width={14} height={14} className="absolute left-2.5 top-1/2 -translate-y-1/2 -rotate-45 pointer-events-none" />
              </div>
            </Field>
          )}
        </div>
      )}
    </div>
  )
}

export default Step3AppDetails
