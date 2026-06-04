'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import TooltipWrapper from '@/components/bountysteps/tooltipWrapper'
import { Loader2 } from 'lucide-react'
import Image from 'next/image'

const StepOne = ({ formData, setFormData, errors, setErrors, id, validateStepOne }) => {
  const [tagOptions, setTagOptions] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const dropdownRef = useRef(null)

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    setFormData({ ...formData, [name]: value })
    if (value) {
      setErrors((prevErrors) => ({ ...prevErrors, [name]: '' }))
    }
  }

  useEffect(() => {
    const fetchUseCases = async () => {
      try {
        setIsLoading(true)
        const res = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/useCases?depth=0`)
        const data = await res.json()
        if (data?.docs) {
          const formatted = data.docs.map((item) => ({
            id: item.id,
            value: item.value || item.id,
            label: item.label,
            description: item.description || 'No description provided',
            price: item.price || 0,
          }))
          setTagOptions(formatted)
        }
      } catch (err) {
        console.error('Error fetching use cases:', err)
      } finally {
        setIsLoading(false)
      }
    }
    fetchUseCases()
  }, [])

  const handleUseCaseSelect = (useCase) => {
    if (formData.useCases[0] === useCase.id) {
      if (id) {
        setFormData((prev) => ({
          ...prev,
          useCases: [],
          bountyType: '',
          estimatedPrice: formData.estimatedPrice,
        }))
      } else {
        setFormData((prev) => ({ ...prev, useCases: [], bountyType: '', estimatedPrice: '' }))
      }
    } else {
      if (id) {
        setFormData((prev) => ({
          ...prev,
          bountyType: useCase?.value,
          useCases: [useCase.id],
          estimatedPrice: formData.estimatedPrice,
        }))
      } else {
        setFormData((prev) => ({
          ...prev,
          bountyType: useCase?.value,
          useCases: [useCase.id],
          estimatedPrice: useCase.price.toString(),
        }))
      }
    }
    setErrors((prev) => ({ ...prev, useCases: '', bountyType: '' }))
  }

  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      // close if needed
    }
  }

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <div className="flex flex-col">
          <label htmlFor="title" className="text-sm font-medium mb-1">
            Bounty Title <span className="text-destructive">*</span>
          </label>
          <TooltipWrapper
            isDisabled={
              Boolean(id) && (formData.status === 'approved' || formData.status === 'expired')
            }
            status={formData.status}
          >
            <Input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleInputChange}
              placeholder="Enter Bounty title"
              className="w-full p-3 border border-border rounded-lg bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed"
              required
              disabled={
                Boolean(id) && (formData.status === 'approved' || formData.status === 'expired')
              }
            />
          </TooltipWrapper>
          <p className="text-sm text-muted-foreground mt-1 ms-1">Please enter the bounty title.</p>
          {errors.title && <p className="text-destructive text-sm mt-1">{errors.title}</p>}
        </div>

        <div className="flex flex-col mt-2">
          <label htmlFor="description" className="text-sm font-medium mb-1">
            Bounty Description <span className="text-destructive">*</span>
          </label>
          <TooltipWrapper
            isDisabled={
              Boolean(id) && (formData.status === 'approved' || formData.status === 'expired')
            }
            status={formData.status}
          >
            <Textarea
              id="content"
              name="content"
              placeholder="Enter Bounty Description"
              value={formData.content}
              onChange={handleInputChange}
              className="text-foreground bg-background border-border focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-100"
              style={{ overflow: 'hidden', resize: 'none' }}
              rows={5}
              required
              disabled={
                Boolean(id) && (formData.status === 'approved' || formData.status === 'expired')
              }
            />
          </TooltipWrapper>
          <p className="text-sm text-muted-foreground mt-1 ms-1 break-words whitespace-pre-wrap">
            Please provide a detailed description of the requirements and criteria needed to complete
            the bounty.
          </p>
          {errors.content && <p className="text-destructive text-sm mt-1">{errors.content}</p>}
        </div>
      </div>

      <div>
        <label className="text-sm font-medium">Bounty UseCases (For budget references)</label>
        <>
          {isLoading ? (
            <div className="w-full flex justify-center items-center">
              <Loader2 className="h-6 w-6 lg:h-10 lg:w-10 animate-spin md:mt-20" />
            </div>
          ) : (
            <div className="overflow-y-auto max-h-80 pr-2 space-y-2 mt-2">
              {tagOptions.map((useCase, index) => {
                const isSelected = formData.bountyType === useCase.value
                return (
                  <div
                    key={index}
                    className={`rounded-lg p-4 shadow-md transition-colors duration-200 flex flex-col cursor-pointer border ${
                      isSelected
                        ? 'bg-primary/20 border-primary'
                        : 'bg-card border-border hover:bg-accent'
                    }`}
                    onClick={() => handleUseCaseSelect(useCase)}
                  >
                    <div className="flex items-center justify-between w-full">
                      <h4 className="text-foreground font-semibold flex-grow">{useCase.label}</h4>
                      <div className="flex items-center gap-1 flex-shrink-0 ml-2">
                        <p className="text-sm text-foreground">
                          <span className="font-medium">{useCase.price}</span>
                        </p>
                        <div className="flex -rotate-45">
                          <Image
                            src={`${process.env.NEXT_PUBLIC_CLOUDFLARE_PUBLIC_R2}/coin-png.webp`}
                            width={20}
                            height={20}
                            alt="Coin"
                          />
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground break-words whitespace-normal overflow-hidden mt-1">
                      {useCase.description}
                    </p>
                  </div>
                )
              })}
            </div>
          )}
        </>
        {(errors.useCases || errors.bountyType) && (
          <p className="text-destructive text-sm mt-1">{errors.useCases || errors.bountyType}</p>
        )}
      </div>
    </div>
  )
}

export default StepOne
