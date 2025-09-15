    import { getServerSideUser } from '@/lib/payload-utils'
    import { cookies } from 'next/headers'
    import { getPayloadClient } from '@/server/get-payload'
    import { notFound } from 'next/navigation'
    import Link from 'next/link'

    interface PageProps {
    searchParams: {
        [key: string]: string | string[] | undefined
    }
    }

    const WorkshopSuccessPage = async ({ searchParams }: PageProps) => {
    const orderId = searchParams.orderId;
    const nextCookies = cookies()

    // Get user if logged in (but don't require authentication)
    const response = await getServerSideUser(nextCookies);
    const { user } = response.status === 200 ? response : { user: null };

    const payload = await getPayloadClient()

    // Try to find workshop order
    const { docs: workshopOrders }: any = await payload.find({
        collection: 'workshop-orders',
        depth: 2,
        where: {
        id: {
            equals: orderId,
        },
        },
    })

    const order = workshopOrders[0]

    if (!order) return notFound()

    // Get enrollment details if available
    let enrollment = null;
    if (order.enrollment) {
        const enrollmentId = typeof order.enrollment === 'object' ? order.enrollment.id : order.enrollment;
        try {
        const { docs: enrollments }: any = await payload.find({
            collection: 'workshopEnrollments',
            depth: 2,
            where: {
            id: {
                equals: enrollmentId,
            },
            },
        })
        enrollment = enrollments[0]
        } catch (error) {
        // If enrollment fetch fails, use the enrollment data from order if available
        if (typeof order.enrollment === 'object') {
            enrollment = order.enrollment;
        }
        }
    }

    return (
        <main className='min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
            <div className='max-w-2xl w-full space-y-8'>
                {/* Success Header */}
                <div className='text-center'>
                    <div className='mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-6'>
                        <svg className='h-8 w-8 text-green-600' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M5 13l4 4L19 7' />
                        </svg>
                    </div>
                    <h1 className='text-4xl font-bold text-gray-900 mb-2'>
                        🎉 Enrollment Successful!
                    </h1>
                    <p className='text-xl text-gray-600 mb-8'>
                        You&apos;re all set for <strong className='text-blue-600'>{order.workshop?.title || 'the workshop'}</strong>
                    </p>
                </div>

                {/* Workshop Details Card */}
                <div className='bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden'>
                    <div className='bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4'>
                        <h2 className='text-lg font-semibold text-white'>Workshop Details</h2>
                    </div>
                    <div className='p-6'>
                        <div className='flex items-start justify-between mb-4'>
                            <div>
                                <h3 className='text-2xl font-bold text-gray-900 mb-2'>
                                    {order.workshop?.title || 'Workshop'}
                                </h3>
                                {order.workshop?.schedule?.startDate && (
                                    <div className='flex items-center text-gray-600 mb-2'>
                                        <svg className='w-5 h-5 mr-2' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                            <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' />
                                        </svg>
                                        {new Date(order.workshop.schedule.startDate).toLocaleDateString('en-US', {
                                            weekday: 'long',
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                            hour: '2-digit',
                                            minute: '2-digit'
                                        })}
                                    </div>
                                )}
                            </div>
                            <div className='text-right'>
                                <div className='text-sm text-gray-500 mb-1'>Amount Paid</div>
                                <div className='text-3xl font-bold text-green-600'>₹{order.total.toLocaleString('en-IN')}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Next Steps Card */}
                <div className='bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden'>
                    <div className='bg-gradient-to-r from-green-500 to-teal-600 px-6 py-4'>
                        <h2 className='text-lg font-semibold text-white flex items-center'>
                            <svg className='w-5 h-5 mr-2' fill='none' stroke='currentColor' viewBox='0 0 24 24'>
                                <path strokeLinecap='round' strokeLinejoin='round' strokeWidth={2} d='M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' />
                            </svg>
                            What&apos;s Next?
                        </h2>
                    </div>
                    <div className='p-6'>
                        <ul className='space-y-3'>
                            <li className='flex items-start'>
                                <div className='flex-shrink-0 w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mr-3 mt-0.5'>
                                    <div className='w-2 h-2 bg-green-600 rounded-full'></div>
                                </div>
                                <span className='text-gray-700'>Confirmation email sent to your inbox</span>
                            </li>
                            <li className='flex items-start'>
                                <div className='flex-shrink-0 w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mr-3 mt-0.5'>
                                    <div className='w-2 h-2 bg-blue-600 rounded-full'></div>
                                </div>
                                <span className='text-gray-700'>Workshop materials will be shared soon</span>
                            </li>
                            <li className='flex items-start'>
                                <div className='flex-shrink-0 w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center mr-3 mt-0.5'>
                                    <div className='w-2 h-2 bg-purple-600 rounded-full'></div>
                                </div>
                                <span className='text-gray-700'>Join link will arrive 24 hours before</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className='flex flex-col sm:flex-row gap-4'>
                    <Link
                        href='/academy'
                        className='flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl text-center font-semibold hover:from-blue-700 hover:to-purple-700 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1'
                    >
                        Browse More Workshops
                    </Link>
                    {user ? (
                        <Link
                            href='/dashboard'
                            className='flex-1 bg-white border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl text-center font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1'
                        >
                            Go to Dashboard
                        </Link>
                    ) : (
                        <Link
                            href='/'
                            className='flex-1 bg-white border-2 border-gray-300 text-gray-700 px-8 py-4 rounded-xl text-center font-semibold hover:bg-gray-50 hover:border-gray-400 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1'
                        >
                            Go to Home
                        </Link>
                    )}
                </div>
            </div>
        </main>
    )
    }

    export default WorkshopSuccessPage
