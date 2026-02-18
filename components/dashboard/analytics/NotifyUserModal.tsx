'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import axios from 'axios'
import { Send, Mail, X, Bell, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

interface NotifyUserModalProps {
    // Optional controlled props
    isOpen?: boolean
    onClose?: () => void
    defaultEmail?: string
    replyContext?: {
        name: string
        query: string
        date: string
    }
}

export const NotifyUserModal = ({ 
    isOpen: controlledIsOpen, 
    onClose: controlledOnClose, 
    defaultEmail, 
    replyContext 
}: NotifyUserModalProps = {}) => {
    const [internalIsOpen, setInternalIsOpen] = useState(false)
    const isOpen = controlledIsOpen !== undefined ? controlledIsOpen : internalIsOpen
    const setIsOpen = (value: boolean) => {
        if (controlledOnClose && !value) {
            controlledOnClose()
        } else {
            setInternalIsOpen(value)
        }
    }

    const [email, setEmail] = useState('')
    const [message, setMessage] = useState('')
    const [sendEmail, setSendEmail] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    // Email autocomplete state
    const [emailSuggestions, setEmailSuggestions] = useState<string[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [isSearching, setIsSearching] = useState(false)
    const [searchError, setSearchError] = useState('')
    const debounceRef = useRef<NodeJS.Timeout | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)

    // Reset/Init values when modal opens
    useEffect(() => {
        if (isOpen) {
            if (defaultEmail) {
                setEmail(defaultEmail)
                setSendEmail(true) // Default to true if replying
            } else {
                setEmail('')
                setSendEmail(false) 
            }
            setMessage('')
            setEmailSuggestions([])
            setShowSuggestions(false)
        }
    }, [isOpen, defaultEmail])

    // Debounced email search
    const searchEmails = useCallback(async (query: string) => {
        if (query.length < 3) {
            setEmailSuggestions([])
            setSearchError(query.length > 0 ? 'Type at least 3 characters to search' : '')
            setShowSuggestions(query.length > 0)
            return
        }

        setIsSearching(true)
        setSearchError('')
        try {
            const res = await axios.get(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/search-emails`,
                { 
                    params: { query },
                    withCredentials: true 
                }
            )
            if (res.data.success) {
                setEmailSuggestions(res.data.emails || [])
                setShowSuggestions(true)
                if (res.data.emails?.length === 0) {
                    setSearchError('No matching users found')
                }
            }
        } catch (error: any) {
            console.error('Email search error:', error)
            setSearchError('Failed to search emails')
            setEmailSuggestions([])
        } finally {
            setIsSearching(false)
        }
    }, [])

    // Handle input change with debounce
    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (defaultEmail) return // Prevent editing if defaultEmail is provided (reply mode)

        const value = e.target.value
        setEmail(value)

        // Clear previous timeout
        if (debounceRef.current) {
            clearTimeout(debounceRef.current)
        }

        // Debounce the search
        debounceRef.current = setTimeout(() => {
            searchEmails(value.trim())
        }, 300)
    }

    // Handle email selection from dropdown
    const handleSelectEmail = (selectedEmail: string) => {
        setEmail(selectedEmail)
        setShowSuggestions(false)
        setEmailSuggestions([])
        setSearchError('')
    }

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current && 
                !dropdownRef.current.contains(event.target as Node) &&
                inputRef.current &&
                !inputRef.current.contains(event.target as Node)
            ) {
                setShowSuggestions(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // Cleanup debounce on unmount
    useEffect(() => {
        return () => {
            if (debounceRef.current) {
                clearTimeout(debounceRef.current)
            }
        }
    }, [])

    const handleSend = async () => {
        if (!email || !message) {
            toast.error("Please fill in all fields")
            return
        }

        setIsLoading(true)
        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/send-notif`, {
                email,
                message,
                sendEmail
            }, { withCredentials: true })

            toast.success(res.data.message || (replyContext ? "Reply Sent Successfully" : "Notification Sent"))
            setIsOpen(false)
            setEmail('')
            setMessage('')
            setSendEmail(false)
        } catch (error: any) {
            console.error(error)
            toast.error(error.response?.data?.error || "Failed to send notification")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <>
            {/* Context Trigger Button - Only show if not controlled externally */}
            {controlledIsOpen === undefined && (
                <button 
                    onClick={() => setIsOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-all font-medium text-sm w-full md:w-auto justify-center"
                >
                    <Bell className="w-4 h-4" />
                    Notify User
                </button>
            )}

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-card w-full max-w-md rounded-xl shadow-xl border relative overflow-hidden"
                        >
                            {/* Header */}
                            <div className="p-4 border-b flex justify-between items-center bg-muted/30">
                                <h4 className="font-semibold flex items-center gap-2">
                                    <Send className="w-4 h-4 text-primary" />
                                    {replyContext ? 'Reply to Inquiry' : 'Send Notification'}
                                </h4>
                                <button 
                                    onClick={() => setIsOpen(false)}
                                    className="p-1 hover:bg-muted rounded-full transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="p-6 flex flex-col gap-4">
                                
                                {/* Context Card for Replies */}
                                {replyContext && (
                                    <div className="bg-muted/50 p-3 rounded-md text-xs text-muted-foreground border">
                                        <p className="font-semibold mb-1">Inquiry from {replyContext.name || 'User'} <span className="font-normal opacity-70">({new Date(replyContext.date).toLocaleDateString()})</span></p>
                                        <p className="italic max-h-32 overflow-y-auto no-scrollbar text-muted-foreground/90">"{replyContext.query}"</p>
                                    </div>
                                )}

                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium">{replyContext ? 'To' : 'User Email'}</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                                        <input 
                                            ref={inputRef}
                                            type="email" 
                                            placeholder={defaultEmail ? "" : "Start typing to search..."}
                                            className={`w-full pl-9 pr-8 p-2 border bg-background text-sm focus:ring-2 focus:ring-primary/20 outline-none ${showSuggestions && (emailSuggestions.length > 0 || isSearching || searchError) && !defaultEmail ? 'rounded-t-md' : 'rounded-md'} ${defaultEmail ? 'bg-muted/50 cursor-not-allowed' : ''}`}
                                            value={email}
                                            onChange={handleEmailChange}
                                            readOnly={!!defaultEmail}
                                            onFocus={() => {
                                                // Only show suggestions on focus if we have content to show and NOT in reply mode
                                                if (!defaultEmail && (emailSuggestions.length > 0 || searchError)) {
                                                    setShowSuggestions(true)
                                                }
                                            }}
                                            autoComplete="off"
                                        />
                                        {!defaultEmail && isSearching && (
                                            <Loader2 className="absolute right-3 top-2.5 w-4 h-4 text-muted-foreground animate-spin" />
                                        )}
                                        
                                        {/* Email suggestions dropdown - Only show if NOT in reply mode */}
                                        {!defaultEmail && showSuggestions && (
                                            <div 
                                                ref={dropdownRef}
                                                className="absolute z-10 w-full bg-card border border-t-0 rounded-b-md shadow-lg max-h-48 overflow-y-auto no-scrollbar"
                                            >
                                                {isSearching ? (
                                                    <div className="p-3 text-sm text-muted-foreground flex items-center gap-2">
                                                        <Loader2 className="w-4 h-4 animate-spin" />
                                                        Searching...
                                                    </div>
                                                ) : searchError ? (
                                                    <div className="p-3 text-sm text-muted-foreground">
                                                        {searchError}
                                                    </div>
                                                ) : emailSuggestions.length > 0 ? (
                                                    emailSuggestions.map((suggestedEmail, index) => (
                                                        <button
                                                            key={index}
                                                            type="button"
                                                            onClick={() => handleSelectEmail(suggestedEmail)}
                                                            className="w-full px-3 py-2 text-left text-sm hover:bg-muted transition-colors flex items-center gap-2"
                                                        >
                                                            <Mail className="w-4 h-4 text-muted-foreground" />
                                                            {suggestedEmail}
                                                        </button>
                                                    ))
                                                ) : null}
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium">Message</label>
                                    <textarea 
                                        placeholder={replyContext ? "Type your reply here..." : "Type your message here..."}
                                        className="w-full p-3 rounded-md border bg-background text-sm min-h-[120px] focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
                                        autoFocus={!!replyContext}
                                    />
                                </div>
                                
                                <div className="flex items-center gap-2 pt-2">
                                    <input 
                                        type="checkbox" 
                                        id="sendEmail" 
                                        checked={sendEmail}
                                        onChange={(e) => setSendEmail(e.target.checked)}
                                        className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                    />
                                    <label htmlFor="sendEmail" className="text-sm cursor-pointer select-none">
                                        {replyContext ? 'Send as Email Notification' : 'Also send via Email'}
                                    </label>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="p-4 bg-muted/30 flex justify-end gap-2">
                                <button 
                                    onClick={() => setIsOpen(false)}
                                    className="px-3 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    onClick={handleSend}
                                    disabled={isLoading}
                                    className="px-4 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:opacity-90 disabled:opacity-50 transition-all flex items-center gap-2"
                                >
                                    {isLoading ? 'Sending...' : (replyContext ? 'Send Reply' : 'Send Now')}
                                    {!isLoading && <Send className="w-3 h-3" />}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    )
}
