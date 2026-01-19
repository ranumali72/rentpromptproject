'use client'

import { useState } from 'react'
import axios from 'axios'
import { Send, Search, CheckCircle, AlertCircle, Mail } from 'lucide-react'
import { toast } from 'sonner'

export const SendNotificationCard = () => {
    const [email, setEmail] = useState('')
    const [message, setMessage] = useState('')
    const [status, setStatus] = useState<'idle' | 'searching' | 'sending' | 'success' | 'error'>('idle')
    const [statusMsg, setStatusMsg] = useState('')

    const handleSend = async () => {
        if (!email || !message) {
            toast.error("Please enter both email and message")
            return
        }

        try {
            setStatus('searching')
            
            // 1. Find User by Email
            // Note: Admin permission required to search users like this
            const userRes = await axios.get(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users`, {
                params: {
                    where: {
                        email: { equals: email }
                    }
                },
                withCredentials: true
            })

            const users = userRes.data.docs
            if (!users || users.length === 0) {
                setStatus('error')
                setStatusMsg('User not found with this email.')
                toast.error("User not found")
                return
            }

            const targetUserId = users[0].id
            const targetUserName = users[0].name || email

            // 2. Send Notification
            setStatus('sending')
            await axios.post(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/notifications`, {
                user: targetUserId,
                message: message,
                link: '/dashboard', // Default link
                read: false
            }, { withCredentials: true })

            setStatus('success')
            setStatusMsg(`Sent to ${targetUserName}`)
            toast.success(`Notification sent to ${targetUserName}`)
            
            // Reset form
            setMessage('')
            // Keep email for potential follow up or reset? Let's keep it.
            setTimeout(() => setStatus('idle'), 3000)

        } catch (err) {
            console.error(err)
            setStatus('error')
            setStatusMsg('Failed to send. Check permissions.')
            toast.error("Failed to send notification")
        }
    }

    return (
        <div className="rounded-xl border bg-card p-6 shadow-sm h-full flex flex-col">
            <div className="flex items-center gap-2 mb-4 border-b pb-4">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                     <Send className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                    <h3 className="font-semibold">Send User Notification</h3>
                    <p className="text-xs text-muted-foreground">Direct message to user dashboard</p>
                </div>
            </div>

            <div className="space-y-4 flex-1">
                <div className="space-y-2">
                    <label className="text-sm font-medium flex items-center gap-2">
                        <Mail className="w-3 h-3" />
                         Recipient Email
                    </label>
                    <div className="relative">
                        <input 
                            type="email" 
                            placeholder="user@example.com"
                            className="w-full p-2 pl-9 rounded-md border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                        <Search className="w-4 h-4 absolute left-3 top-2.5 text-muted-foreground" />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium">Message</label>
                    <textarea 
                        placeholder="Enter your notification message here..."
                        className="w-full p-3 rounded-md border bg-background text-sm min-h-[100px] focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                    />
                </div>

                {status === 'error' && (
                    <div className="p-2 text-xs text-red-600 bg-red-50 dark:bg-red-900/20 rounded flex items-center gap-2">
                        <AlertCircle className="w-4 h-4" />
                        {statusMsg}
                    </div>
                )}
                
                {status === 'success' && (
                    <div className="p-2 text-xs text-green-600 bg-green-50 dark:bg-green-900/20 rounded flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        {statusMsg}
                    </div>
                )}
            </div>
            
            <button 
                onClick={handleSend}
                disabled={status === 'sending' || status === 'searching' || !email || !message}
                className="mt-4 w-full py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
            >
                {status === 'sending' || status === 'searching' ? (
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                ) : (
                    <Send className="w-4 h-4" />
                )}
                {status === 'sending' ? 'Sending...' : 'Send Notification'}
            </button>
        </div>
    )
}
