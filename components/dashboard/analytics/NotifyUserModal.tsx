'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import axios from 'axios'
import { Send, Mail, X, Bell, Loader2, CheckCircle2, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

interface NotifyUserModalProps {
    // Optional controlled props
    isOpen?: boolean
    onClose?: () => void
    defaultEmail?: string
    replyContext?: {
        id?: string
        name: string
        query: string
        date: string
        category?: string
    }
    // Called after a successful send so the parent can refresh its list (e.g. new "replied" status)
    onSent?: () => void
}

type UserStatus = 'idle' | 'checking' | 'found' | 'not-found'

interface MessageTemplate {
    value: string
    label: string
    // ContactInfo category this template auto-applies to when replying
    category?: string
    subject: string
    body: string
}

const SIGN_OFF = `\n\nBest regards,\nThe RentPrompts Team`
const DEFAULT_SUBJECT = 'New Message from RentPrompts'

// Used until the CMS messageTemplates collection has entries, or if the fetch fails.
const FALLBACK_TEMPLATES: MessageTemplate[] = [
    {
        value: 'fallback-product_access',
        label: 'Product Access Issue',
        subject: 'Update on your RentPrompts order',
        body: `Hi,\n\nThank you for reaching out, and sorry for the trouble.\n\nWe've received your query regarding your product order:\n\nOrder ID: [Order ID]\nOrder Amount: [Amount]\n\nWe'll check your order and product access from our end. Could you please let us know what happens when you try to access the product? A screenshot would help us a lot.\n\nWe'll get back to you shortly with an update.${SIGN_OFF}`,
    },
    {
        value: 'fallback-billing',
        label: 'Billing / Payment Issue',
        category: 'billing',
        subject: 'Re: Your billing query — RentPrompts Support',
        body: `Hi,\n\nThank you for reaching out, and sorry for the trouble with your payment.\n\nCould you please share the following so we can look into it:\n- Order ID / Transaction ID\n- Payment method used\n- Any error message you saw\n\nWe'll investigate and get back to you as soon as possible.${SIGN_OFF}`,
    },
    {
        value: 'fallback-technical',
        label: 'Technical Support',
        category: 'technical',
        subject: 'Re: Your technical query — RentPrompts Support',
        body: `Hi,\n\nThank you for reaching out, and sorry for the inconvenience.\n\nCould you share a few more details so we can help faster:\n- What were you trying to do?\n- What happened instead (error message / screenshot)?\n- Device and browser you're using\n\nWe'll look into this and follow up shortly.${SIGN_OFF}`,
    },
    {
        value: 'fallback-academy',
        label: 'Course / Academy Query',
        category: 'academy',
        subject: 'Re: Your course query — RentPrompts Academy',
        body: `Hi,\n\nThanks for reaching out about the course.\n\nWe've received your query and will get back to you shortly with the details you need.${SIGN_OFF}`,
    },
    {
        value: 'fallback-general',
        label: 'General Acknowledgement',
        category: 'general',
        subject: 'Re: Your message — RentPrompts Support',
        body: `Hi,\n\nThank you for reaching out. We've received your message and will get back to you shortly.\n\nIf there's anything urgent, feel free to reply to this email with more details.${SIGN_OFF}`,
    },
]

export const NotifyUserModal = ({
    isOpen: controlledIsOpen,
    onClose: controlledOnClose,
    defaultEmail,
    replyContext,
    onSent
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
    const [subject, setSubject] = useState('')
    const [sendEmail, setSendEmail] = useState(false)
    const [notifyInApp, setNotifyInApp] = useState(true)
    const [isLoading, setIsLoading] = useState(false)
    const [selectedTemplate, setSelectedTemplate] = useState('')

    const [templates, setTemplates] = useState<MessageTemplate[]>(FALLBACK_TEMPLATES)
    const templatesFetchedRef = useRef(false)

    // Whether the typed email belongs to a registered account (drives in-app availability)
    const [userStatus, setUserStatus] = useState<UserStatus>('idle')

    // Email autocomplete state
    const [emailSuggestions, setEmailSuggestions] = useState<string[]>([])
    const [showSuggestions, setShowSuggestions] = useState(false)
    const [isSearching, setIsSearching] = useState(false)
    const [searchError, setSearchError] = useState('')
    const debounceRef = useRef<NodeJS.Timeout | null>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const dropdownRef = useRef<HTMLDivElement>(null)

    // Checks whether `query` matches a registered user, and (outside reply mode) fills the autocomplete dropdown.
    const checkEmailStatus = useCallback(async (query: string, forSuggestions: boolean) => {
        if (query.length < 3) {
            if (forSuggestions) {
                setEmailSuggestions([])
                setSearchError(query.length > 0 ? 'Type at least 3 characters to search' : '')
                setShowSuggestions(query.length > 0)
            }
            setUserStatus('idle')
            return
        }

        setIsSearching(true)
        if (forSuggestions) setSearchError('')
        try {
            const res = await axios.get(
                `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/search-emails`,
                {
                    params: { query },
                    withCredentials: true
                }
            )
            const emails: string[] = res.data.success ? (res.data.emails || []) : []
            const isExactMatch = emails.some(e => e.toLowerCase() === query.trim().toLowerCase())
            const looksLikeCompleteEmail = /^\S+@\S+\.\S+$/.test(query.trim())

            if (isExactMatch) {
                setUserStatus('found')
            } else if (looksLikeCompleteEmail) {
                setUserStatus('not-found')
            } else {
                setUserStatus('idle')
            }

            if (forSuggestions) {
                setEmailSuggestions(emails)
                setShowSuggestions(true)
                if (emails.length === 0) {
                    setSearchError('No matching users found')
                }
            }
        } catch (error: any) {
            console.error('Email search error:', error)
            if (forSuggestions) {
                setSearchError('Failed to search emails')
                setEmailSuggestions([])
            }
            setUserStatus('idle')
        } finally {
            setIsSearching(false)
        }
    }, [])

    // Fetch CMS templates once — component stays mounted across opens, so this never re-fires.
    useEffect(() => {
        if (templatesFetchedRef.current) return
        templatesFetchedRef.current = true

        axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/message-templates`, {
            params: { limit: 200, depth: 0 },
            withCredentials: true
        }).then(res => {
            const docs: any[] = res.data?.docs || []
            const active = docs
                .filter(d => d.active !== false)
                .map(d => ({
                    value: d.id,
                    label: d.name,
                    category: d.category,
                    subject: d.subject,
                    body: d.body,
                }))
                .sort((a, b) => a.label.localeCompare(b.label))

            if (active.length > 0) {
                setTemplates(active)
            }
            // else: keep FALLBACK_TEMPLATES — the CMS collection is just empty so far
        }).catch(error => {
            console.error('Failed to load message templates, using built-in defaults:', error)
            // keep FALLBACK_TEMPLATES
        })
    }, [])

    // Reset/init on open. Ref-guarded (not just `isOpen` in deps) so `templates` loading later can't re-fire this and clobber an in-progress edit.
    const appliedDefaultsRef = useRef(false)
    useEffect(() => {
        if (!isOpen) {
            appliedDefaultsRef.current = false
            return
        }
        if (appliedDefaultsRef.current) return
        appliedDefaultsRef.current = true

        if (defaultEmail) {
            setEmail(defaultEmail)
            setSendEmail(true) // Default to true if replying — guest queries often have no account
            setNotifyInApp(false)
            setUserStatus('checking')
            checkEmailStatus(defaultEmail, false)
        } else {
            setEmail('')
            setSendEmail(false)
            setNotifyInApp(true)
            setUserStatus('idle')
        }

        // Auto-apply the template matching this inquiry's category, if any
        const matchedTemplate = replyContext?.category
            ? templates.find(t => t.category === replyContext.category)
            : undefined
        setMessage(matchedTemplate?.body || '')
        setSubject(matchedTemplate?.subject || (defaultEmail ? DEFAULT_SUBJECT : ''))
        setSelectedTemplate(matchedTemplate?.value || '')

        setEmailSuggestions([])
        setShowSuggestions(false)
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, defaultEmail, templates])

    const handleTemplateChange = (value: string) => {
        const template = templates.find(t => t.value === value)
        if (template) {
            setMessage(template.body)
            setSubject(template.subject)
        }
        setSelectedTemplate(value)
    }

    // Auto-disable in-app notification once we know there's no matching account
    useEffect(() => {
        if (userStatus === 'not-found' && notifyInApp) {
            setNotifyInApp(false)
        }
    }, [userStatus, notifyInApp])

    // Handle input change with debounce
    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (defaultEmail) return // Prevent editing if defaultEmail is provided (reply mode)

        const value = e.target.value
        setEmail(value)
        setUserStatus('idle')

        // Clear previous timeout
        if (debounceRef.current) {
            clearTimeout(debounceRef.current)
        }

        // Debounce the search
        debounceRef.current = setTimeout(() => {
            checkEmailStatus(value.trim(), true)
        }, 300)
    }

    // Handle email selection from dropdown
    const handleSelectEmail = (selectedEmail: string) => {
        setEmail(selectedEmail)
        setShowSuggestions(false)
        setEmailSuggestions([])
        setSearchError('')
        setUserStatus('found')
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

        if (!notifyInApp && !sendEmail) {
            toast.error("Select at least one delivery method")
            return
        }

        if (sendEmail && !subject.trim()) {
            toast.error("Add a subject line for the email")
            return
        }

        setIsLoading(true)
        try {
            const res = await axios.post(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/send-notif`, {
                email,
                message,
                subject: sendEmail ? subject.trim() : undefined,
                sendEmail,
                notifyInApp,
                contactId: replyContext?.id
            }, { withCredentials: true })

            const successMessage = res.data.message || (replyContext ? "Reply Sent Successfully" : "Notification Sent")
            if (res.data.emailError) {
                toast.warning(successMessage)
            } else {
                toast.success(successMessage)
            }

            setIsOpen(false)
            setEmail('')
            setMessage('')
            setSubject('')
            setSendEmail(false)
            setNotifyInApp(true)
            setSelectedTemplate('')
            onSent?.()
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
                            className="bg-card w-full max-w-md max-h-[90vh] rounded-xl shadow-xl border relative overflow-hidden flex flex-col"
                        >
                            {/* Header */}
                            <div className="p-4 border-b flex justify-between items-center bg-muted/30 shrink-0">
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
                            <div className="p-6 flex flex-col gap-4 overflow-y-auto min-h-0">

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
                                        {isSearching && (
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

                                    {/* Account status indicator */}
                                    {userStatus === 'found' && (
                                        <p className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400">
                                            <CheckCircle2 className="w-3.5 h-3.5" />
                                            Registered user — in-app and email are both available
                                        </p>
                                    )}
                                    {userStatus === 'not-found' && (
                                        <p className="flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                                            <AlertTriangle className="w-3.5 h-3.5" />
                                            No account found for this email — only email delivery is available
                                        </p>
                                    )}
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium">Template</label>
                                    <select
                                        value={selectedTemplate}
                                        onChange={(e) => handleTemplateChange(e.target.value)}
                                        className="w-full p-2 rounded-md border bg-background text-sm text-muted-foreground focus:ring-2 focus:ring-primary/20 outline-none"
                                    >
                                        <option value="">Quick template (optional)…</option>
                                        {templates.map(template => (
                                            <option key={template.value} value={template.value}>
                                                {template.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium">
                                        Subject
                                        {!sendEmail && (
                                            <span className="ml-1 text-xs font-normal text-muted-foreground">
                                                (only used if "Send via email" is on)
                                            </span>
                                        )}
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Email subject"
                                        value={subject}
                                        onChange={e => setSubject(e.target.value)}
                                        maxLength={200}
                                        className="w-full p-2 rounded-md border bg-background text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                                    />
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

                                <div className="flex flex-col gap-2 pt-2">
                                    <label
                                        htmlFor="notifyInApp"
                                        className={`flex items-center gap-2 text-sm select-none ${userStatus === 'not-found' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                    >
                                        <input
                                            type="checkbox"
                                            id="notifyInApp"
                                            checked={notifyInApp}
                                            disabled={userStatus === 'not-found'}
                                            onChange={(e) => setNotifyInApp(e.target.checked)}
                                            className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary disabled:cursor-not-allowed"
                                        />
                                        In-app notification
                                        {userStatus === 'not-found' && (
                                            <span className="text-[11px] text-muted-foreground">(requires an account)</span>
                                        )}
                                    </label>
                                    <label htmlFor="sendEmail" className="flex items-center gap-2 text-sm cursor-pointer select-none">
                                        <input
                                            type="checkbox"
                                            id="sendEmail"
                                            checked={sendEmail}
                                            onChange={(e) => {
                                                setSendEmail(e.target.checked)
                                                if (e.target.checked && !subject.trim()) {
                                                    setSubject(DEFAULT_SUBJECT)
                                                }
                                            }}
                                            className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
                                        />
                                        Send via email
                                    </label>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="p-4 bg-muted/30 flex justify-end gap-2 shrink-0 border-t">
                                <button
                                    onClick={() => setIsOpen(false)}
                                    className="px-3 py-2 text-sm font-medium hover:bg-muted rounded-md transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSend}
                                    disabled={isLoading || (!notifyInApp && !sendEmail)}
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
