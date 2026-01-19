'use client'

import { useState } from 'react'
import axios from 'axios'
import { Send, Mail, X, Bell } from 'lucide-react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

export const NotifyUserModal = () => {
    const [isOpen, setIsOpen] = useState(false)
    const [email, setEmail] = useState('')
    const [message, setMessage] = useState('')
    const [sendEmail, setSendEmail] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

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

            toast.success(res.data.message || "Notification Sent")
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
            <button 
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-all font-medium text-sm w-full md:w-auto justify-center"
            >
                <Bell className="w-4 h-4" />
                Notify User
            </button>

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
                                <h3 className="font-semibold flex items-center gap-2">
                                    <Send className="w-4 h-4 text-primary" />
                                    Send Notification
                                </h3>
                                <button 
                                    onClick={() => setIsOpen(false)}
                                    className="p-1 hover:bg-muted rounded-full transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="p-6 flex flex-col gap-4">
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium">User Email</label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-2.5 w-4 h-4 text-muted-foreground" />
                                        <input 
                                            type="email" 
                                            placeholder="user@example.com"
                                            className="w-full pl-9 p-2 rounded-md border bg-background text-sm focus:ring-2 focus:ring-primary/20 outline-none"
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="flex flex-col gap-2">
                                    <label className="text-sm font-medium">Message</label>
                                    <textarea 
                                        placeholder="Type your message here..."
                                        className="w-full p-3 rounded-md border bg-background text-sm min-h-[120px] focus:ring-2 focus:ring-primary/20 outline-none resize-none"
                                        value={message}
                                        onChange={e => setMessage(e.target.value)}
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
                                        Also send via Email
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
                                    {isLoading ? 'Sending...' : 'Send Now'}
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
