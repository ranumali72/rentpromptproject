import React, { useState, useEffect, useRef } from 'react'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import Link from 'next/link'
import { handleUploadFile, handleRemoveFile } from '@/app/utils/fileuploadhelper'
import { UploadCloud, CheckCircle2, X, Loader2 } from 'lucide-react'
import TooltipWrapper from '@/components/bountysteps/tooltipWrapper'
import Image from 'next/image'
import { redirect } from 'next/navigation'

const StepTwo = ({ user, formData, setFormData, errors, setErrors, id }) => {
  const [updatePriceMessage, setUpdatePriceMessage] = useState(false)
  const [lowBalanceWarning, setLowBalanceWarning] = useState('')
  const [initialCompletionDate] = useState(formData.completionDate)
  const [initialApplyExpireDate] = useState(formData.applyExpireDate)
  const originalApprovedPriceRef = useRef(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const [fileLoading, setFileLoading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  if (!user) {
    redirect('/sign-in')
  }

  useEffect(() => {
    if (
      (formData.status === 'approved' ||
        formData.status === 'pending' ||
        formData.status === 'expired') &&
      originalApprovedPriceRef.current === null &&
      formData.estimatedPrice
    ) {
      originalApprovedPriceRef.current = parseFloat(formData.estimatedPrice)
    }
  }, [formData.status, formData.estimatedPrice])

  useEffect(() => {
    if (
      formData?.estimatedPrice &&
      formData.status !== 'approved' &&
      formData.status !== 'pending' &&
      formData.status !== 'expired'
    ) {
      const price = parseFloat(formData.estimatedPrice)
      if (!isNaN(price)) {
        if (price > user?.coinBalance) {
          setLowBalanceWarning(
            'Insufficient balance to publish this bounty. You can still save it as a draft.',
          )
        } else {
          setLowBalanceWarning('')
        }
      }
    }
  }, [formData?.estimatedPrice, formData?.status, user?.coinBalance])

  const handleInputChange = (e) => {
    const { name, type, value, checked } = e.target
    const updatedValue = type === 'checkbox' ? checked : value

    if (name === 'applicantsLimit') {
      if (value.trim() === '') {
        setErrors((prev) => ({
          ...prev,
          applicantsLimit: 'Please enter number of accepted applicants.',
        }))
      } else {
        setErrors((prevErrors) => ({ ...prevErrors, applicantsLimit: '' }))
      }
    }

    setFormData((prevFormData) => ({ ...prevFormData, [name]: updatedValue }))

    if (value) {
      setErrors((prevErrors) => ({ ...prevErrors, [name]: '' }))
    }
  }

  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-6">
        <div className="flex md:flex-row flex-col gap-4 w-full">
          <div className="flex flex-col md:w-1/2">
            <label htmlFor="estimatedPrice" className="block text-sm font-medium mb-1">
              Bounty Price <span className="text-destructive">*</span>
            </label>
            <Input
              id="estimatedPrice"
              name="estimatedPrice"
              type="number"
              value={formData.estimatedPrice || ''}
              onChange={(e) => {
                const value = e.target.value
                if (value === '') {
                  setFormData((prev) => ({ ...prev, estimatedPrice: '' }))
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    estimatedPrice: 'Please enter bounty price.',
                  }))
                  setUpdatePriceMessage(false)
                  return
                }

                const newPrice = parseFloat(value)
                if (isNaN(newPrice)) return

                const originalPrice = originalApprovedPriceRef.current ?? 0

                if (
                  formData.status === 'approved' ||
                  formData.status === 'pending' ||
                  formData.status === 'expired'
                ) {
                  const priceDifference = newPrice - originalPrice
                  if (newPrice < originalPrice) {
                    setFormData((prev) => ({ ...prev, estimatedPrice: value }))
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      estimatedPrice: `You can't decrease the bounty price once the bounty status is set to ${formData?.status}.`,
                    }))
                    setUpdatePriceMessage(false)
                    return
                  } else if (priceDifference > user?.coinBalance) {
                    setFormData((prev) => ({ ...prev, estimatedPrice: value }))
                    setLowBalanceWarning(
                      'Insufficient balance to increase the bounty price. You can still save it as a draft.',
                    )
                    setUpdatePriceMessage(false)
                    return
                  } else if (newPrice === originalPrice) {
                    setFormData((prev) => ({
                      ...prev,
                      estimatedPrice: value,
                      updatedEstimatedPrice: 0,
                    }))
                    setUpdatePriceMessage(false)
                    setLowBalanceWarning('')
                    setErrors((prevErrors) => ({ ...prevErrors, estimatedPrice: '' }))
                    return
                  } else {
                    setFormData((prev) => ({
                      ...prev,
                      estimatedPrice: value,
                      updatedEstimatedPrice: priceDifference,
                    }))
                    setUpdatePriceMessage(true)
                    setLowBalanceWarning('')
                    setErrors((prevErrors) => ({ ...prevErrors, estimatedPrice: '' }))
                  }
                } else {
                  if (newPrice > user?.coinBalance) {
                    setFormData((prev) => ({ ...prev, estimatedPrice: value }))
                    setLowBalanceWarning(
                      'Insufficient balance to publish this bounty. You can still save it as a draft.',
                    )
                    setErrors((prevErrors) => ({ ...prevErrors, estimatedPrice: '' }))
                    return
                  } else {
                    setFormData((prev) => ({ ...prev, estimatedPrice: value }))
                    setLowBalanceWarning('')
                    setErrors((prevErrors) => ({ ...prevErrors, estimatedPrice: '' }))
                    setUpdatePriceMessage(false)
                  }
                }
              }}
              min={0}
              className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Enter bounty price"
              required
              autoComplete="off"
            />

            {errors.estimatedPrice && (
              <p className="text-destructive text-sm mt-1 break-words whitespace-normal">
                {errors.estimatedPrice}
              </p>
            )}
            {!errors.estimatedPrice && lowBalanceWarning && (
              <p className="text-destructive text-sm mt-1 break-words whitespace-normal">
                {lowBalanceWarning}
              </p>
            )}

            {updatePriceMessage ? (
              <p className="text-sm mt-2 break-words whitespace-normal text-foreground">
                You&apos;re adding{' '}
                <span className="inline-flex items-center font-semibold ml-1">
                  {formData?.updatedEstimatedPrice}
                  <Image
                    src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                    alt="Coin"
                    width={16}
                    height={16}
                    className="w-4 h-4 ml-1"
                    loading="lazy"
                  />
                </span>{' '}
                to the bounty. This amount will be deducted from your balance.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground mt-1 break-words whitespace-normal truncate items-center gap-1">
                Enter the bounty price in joules. <br />
                (1
                <Image
                  src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                  alt="coin"
                  className="h-5 w-5 inline-block"
                  width={20}
                  height={20}
                />
                = ₹1 INR ≈ $0.012 USD)
              </p>
            )}
          </div>

          <div className="flex flex-col w-full md:w-1/2">
            <label className="block text-sm font-medium mb-1">
              Number of Accepted Applicants <span className="text-destructive">*</span>
            </label>
            <TooltipWrapper
              isDisabled={
                Boolean(id) && (formData.status === 'approved' || formData.status === 'expired')
              }
              status={formData.status}
            >
              <Input
                name="applicantsLimit"
                type="number"
                value={formData?.applicantsLimit || ''}
                onChange={handleInputChange}
                className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="Enter applicants limit"
                required
                min={0}
                disabled={
                  Boolean(id) && (formData.status === 'approved' || formData.status === 'expired')
                }
                autoComplete="off"
              />
            </TooltipWrapper>
            {errors.applicantsLimit && (
              <p className="text-destructive text-sm mt-1 break-words whitespace-normal">
                {errors.applicantsLimit}
              </p>
            )}
            <p className="text-sm text-muted-foreground mt-1 ms-1 break-words whitespace-normal truncate items-center">
              Set how many applicants you will accept to complete this bounty.
            </p>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-4 w-full">
          <div className="flex flex-col w-full md:w-1/2">
            <label className="block text-sm font-medium mb-1">
              Bounty Completion Date <span className="text-destructive">*</span>
            </label>
            <Input
              name="completionDate"
              type="date"
              ref={dateRef}
              value={formData?.completionDate || ''}
              onChange={(e) => {
                const newDate = e.target.value
                if (formData.status === 'approved' || formData.status === 'expired') {
                  if (!initialCompletionDate || new Date(newDate) >= new Date(initialCompletionDate)) {
                    setFormData((prev) => ({ ...prev, completionDate: newDate }))
                    setErrors((prevErrors) => ({ ...prevErrors, completionDate: '' }))
                  } else {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      completionDate:
                        'You can only increase the completion timeline from the originally approved date.',
                    }))
                  }
                } else {
                  setFormData((prev) => ({ ...prev, completionDate: newDate }))
                  setErrors((prevErrors) => ({ ...prevErrors, completionDate: '' }))
                }
              }}
              min={today}
              className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-datetime-edit]:text-foreground"
              required
            />
            {errors.completionDate && (
              <p className="text-destructive text-sm mt-1 break-words whitespace-normal">
                {errors.completionDate}
              </p>
            )}
            <p className="text-sm text-muted-foreground mt-1 ms-1 inline-flex items-center break-words whitespace-pre-wrap">
              Please specify the final deadline for completing this bounty. Applicants must submit
              their proposals by this date.
            </p>
          </div>

          <div className="flex flex-col w-full md:w-1/2">
            <label className="block text-sm font-medium mb-1">
              Last Date to Apply <span className="text-destructive">*</span>
            </label>
            <Input
              name="applyExpireDate"
              type="date"
              ref={dateRef}
              value={formData?.applyExpireDate || ''}
              onChange={(e) => {
                const newDate = e.target.value
                if (formData.status === 'approved' || formData.status === 'expired') {
                  if (!initialApplyExpireDate || new Date(newDate) >= new Date(initialApplyExpireDate)) {
                    setFormData((prev) => ({ ...prev, applyExpireDate: newDate }))
                    setErrors((prevErrors) => ({ ...prevErrors, applyExpireDate: '' }))
                  } else {
                    setErrors((prevErrors) => ({
                      ...prevErrors,
                      applyExpireDate:
                        'You can only increase the expiry timeline from the originally approved date.',
                    }))
                  }
                } else {
                  setFormData((prev) => ({ ...prev, applyExpireDate: newDate }))
                  setErrors((prevErrors) => ({ ...prevErrors, applyExpireDate: '' }))
                }
              }}
              min={today}
              className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-datetime-edit]:text-foreground"
              required
              max={formData.completionDate || undefined}
            />
            {errors.applyExpireDate && (
              <p className="text-destructive text-sm mt-1 break-words whitespace-normal">
                {errors.applyExpireDate}
              </p>
            )}
            <p className="text-sm text-muted-foreground mt-1 ms-1 inline-flex items-center break-words whitespace-pre-wrap">
              Please specify the last date for applicants must submit their proposals. After this
              date, new applications will no longer be accepted.
            </p>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-4">
          <Label className="block text-sm font-semibold mb-2">Upload File</Label>
          {(() => {
            const isDisabled = Boolean(id) && (formData.status === 'approved' || formData.status === 'expired')
            const ALLOWED = ['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','text/plain','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation','application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
            const upload = (e: any) => handleUploadFile({ event: e, updateFileState: () => {}, setLoading: setFileLoading, updateFormData: setFormData, updateErrors: setErrors, allowedFileTypes: ALLOWED, maxFileSize: 50*1024*1024 })
            return (
              <TooltipWrapper isDisabled={isDisabled} status={formData.status}>
                {!formData.product_files?.url ? (
                  <div
                    onDragOver={(e) => { e.preventDefault(); if (!isDisabled) setIsDragging(true) }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => { e.preventDefault(); setIsDragging(false); if (!isDisabled) upload({ target: { files: e.dataTransfer.files } }) }}
                    onClick={() => { if (!isDisabled) fileInputRef.current?.click() }}
                    className={`relative flex flex-col items-center justify-center w-full h-36 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 ${isDragging ? 'border-primary bg-primary/5' : 'border-border bg-background hover:border-primary/50 hover:bg-muted/40'} ${isDisabled ? 'opacity-50 cursor-not-allowed pointer-events-none' : ''}`}
                  >
                    {fileLoading ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="w-6 h-6 text-primary animate-spin" />
                        <span className="text-xs text-muted-foreground">Uploading…</span>
                      </div>
                    ) : (
                      <>
                        <div className="p-3 rounded-xl bg-muted border border-border mb-2">
                          <UploadCloud className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-sm font-medium text-foreground">
                          <span className="text-primary">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX, TXT, PPT, PPTX, XLS, XLSX — max 50 MB</p>
                      </>
                    )}
                    <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx,.txt,.ppt,.pptx,.xls,.xlsx"
                      onChange={upload} disabled={isDisabled} className="hidden" />
                  </div>
                ) : (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/60 border border-border">
                    <span className="text-2xl flex-shrink-0">📄</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{formData.product_files?.filename || 'Attached file'}</p>
                      <p className="text-[10px] text-primary flex items-center gap-1 mt-0.5 font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Uploaded
                      </p>
                    </div>
                    <a href={formData.product_files?.url} target="_blank" rel="noopener noreferrer" className="text-xs text-primary underline flex-shrink-0" onClick={(e) => e.stopPropagation()}>View</a>
                    {!isDisabled && (
                      <button onClick={() => handleRemoveFile({ updateFileState: () => {}, updateFormData: setFormData })}
                        className="p-1.5 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )}
              </TooltipWrapper>
            )
          })()}
        </div>

        <div
          className={`${
            id && (formData.status === 'approved' || formData.status === 'expired') ? 'mt-10' : ''
          }`}
        >
          <label className="flex items-center cursor-pointer">
            <input
              type="checkbox"
              name="termsAccepted"
              checked={formData.termsAccepted || false}
              onChange={handleInputChange}
              className="mr-2"
              required
            />
            <Link href="/bountytandc" target="_blank" className="text-primary hover:underline">
              Accept Terms and Conditions
            </Link>
          </label>
          <p className="text-sm text-muted-foreground mt-1 ms-1">
            Accepting bounty terms and conditions is mandatory.
          </p>
          {errors.termsAccepted && (
            <p className="text-destructive text-sm mt-1">{errors.termsAccepted}</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default StepTwo
