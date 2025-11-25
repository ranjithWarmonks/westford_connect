import React from 'react';
import { cn } from '../../../lib/utils/cn';
import { X } from 'lucide-react';

// type NotificationItem = {
//     id: string;
//     title: string;
//     description: string;
//     date: string;
//     category: string;
//     isUnread?: boolean;
// };

interface NotificationPanelProps {
    open: boolean;
    onClose: () => void;
}

// const notifications: NotificationItem[] = [
//     {
//         id: '1',
//         title: 'Live Webinar Announcement',
//         description: 'Join us for the live webinar on Business and Wellness next Tuesday.',
//         date: '30 Jul, 2024',
//         category: 'Unread',
//         isUnread: true
//     },
//     {
//         id: '2',
//         title: 'User Feedback Request',
//         description: 'Share your thoughts on the Workplace Portal to help us improve the experience.',
//         date: '30 Jul, 2024',
//         category: 'Unread',
//         isUnread: true
//     },
//     {
//         id: '3',
//         title: 'Exciting New Release',
//         description: 'New updates have been rolled out on Business and Wellness Hub.',
//         date: '29 Jul, 2024',
//         category: 'General'
//     },
//     {
//         id: '4',
//         title: 'Welcome to Westford Uni-Online!',
//         description: 'Meet the newest members who joined Business and Wellness Hub.',
//         date: '28 Jul, 2024',
//         category: 'General'
//     }
// ];

const NotificationPanel: React.FC<NotificationPanelProps> = ({ open, onClose }) => {
    React.useEffect(() => {
        if (!open) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [open, onClose]);

    React.useEffect(() => {
        if (!open) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [open]);

    return (
        <div
            className={cn(
                'fixed inset-0 z-50 flex justify-end transition pointer-events-none',
                open && 'pointer-events-auto'
            )}
            aria-hidden={!open}
        >
            <div
                className={cn(
                    'absolute inset-0 transition-opacity duration-300 ease-in-out cursor-pointer',
                    open ? 'opacity-100' : 'opacity-0'
                )}
                onClick={onClose}
                aria-hidden="true"
            />

            <aside
                className={cn(
                    'relative h-[calc(100%-64px)] mt-16 w-full max-w-96 bg-[#1C2745] shadow-2xl transition-transform duration-300 ease-in-out',
                    open ? 'translate-x-0' : 'translate-x-full'
                )}
                role="dialog"
                aria-modal="true"
                aria-labelledby="notification-panel-title"
            >
                <button
                    onClick={onClose}
                    className={cn(
                        'cursor-pointer absolute top-1.5 h-8 w-8 items-center justify-center rounded-full bg-[#535352] transition',
                        open ? ' -left-1.5 -translate-x-full' : ''
                    )}
                    aria-label="Close notifications"
                >
                    <X className="h-4 w-4 mx-auto text-white stroke-3" />
                </button>
                <div className="flex items-center justify-between px-8 py-6">
                    <div className="relative">
                        <h2 id="notification-panel-title" className="text-lg font-semibold text-white">
                            Notifications
                        </h2>
                        <div className="absolute top-1/2 -translate-y-1/2 -left-3 h-4/5 w-1 rounded-full bg-[#DE4A2C]"></div>
                    </div>
                    <div className='flex items-center gap-5'>
                        <button
                            className="cursor-pointer flex items-center gap-2 text-sm font-medium text-gray-300 transition hover:text-white"
                            onClick={() => { }}
                        >
                            <div className='w-[7px] h-[7px] rounded-full bg-white'></div>
                            All
                        </button>
                        <button
                            className="cursor-pointer flex items-center gap-2 text-sm font-medium text-gray-300 transition hover:text-white"
                            onClick={() => { }}
                        >
                            <div className='w-[7px] h-[7px] rounded-full bg-black'></div>
                            Unread
                            <div className='font-semibold bg-[#DE4A2C] text-white rounded-full w-[21px] h-[21px] flex justify-center items-center'>3</div>
                        </button>
                    </div>
                </div>

                <div className="h-[calc(100%-100px)] overflow-y-auto flex flex-col gap-[9px] mx-2.5">
                    <div className="bg-[#2D3857] text-white rounded-[5px] w-full px-5 py-2.5 text-sm">
                        <p>30 Jul, 2024</p>
                        <hr className='my-[5px]' />
                        <ul className='flex flex-col gap-3 list-outside list-image-[url("/src/assets/icons/list/dot.svg")]'>
                            <li>
                                <div className='flex flex-col gap-[5px]'>
                                    <b>Live Webinar Announcement:</b>
                                    <p>Join our upcoming live webinar on Digital Marketing Strategies for 2024 on 01/07/2024 at 09:00 AM | Register now!</p>
                                    <p className='mt-5'>12:10 PM</p>
                                </div>
                            </li>
                            <li>
                                <div className='flex flex-col gap-[5px]'>
                                    <b>User Feedback Request</b>
                                    <p>Please take a moment to share your feedback to help us improve.</p>
                                    <p className='mt-5'>12:10 PM</p>
                                </div>
                            </li>
                        </ul>
                    </div>

                    <div className="bg-[#2D3857] text-white rounded-[5px] w-full px-5 py-2.5 text-sm">
                        <div className="flex flex-col gap-[29px]">
                            <div>
                                <p>21 Jan, 2024</p>
                                <hr className='my-[5px]' />
                                <ul className='flex flex-col gap-3 list-outside list-image-[url("/src/assets/icons/list/line.svg")]'>
                                    <li>
                                        <div className='flex flex-col gap-[5px]'>
                                            <b>New Resources:</b>
                                            <p>Explore new resources added on Business and the Business Environment.</p>
                                            <p className='mt-5'>12:10 PM</p>
                                        </div>
                                    </li>
                                    <li>
                                        <div className='flex flex-col gap-[5px]'>
                                            <b>User Feedback Request</b>
                                            <p>Please take a moment to share your feedback to help us improve.</p>
                                            <p className='mt-5'>12:10 PM</p>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                            <div>
                                <p>29 Dec, 2023</p>
                                <hr className='my-[5px]' />
                                <ul className='flex flex-col gap-3 list-outside list-image-[url("/src/assets/icons/list/line.svg")]'>
                                    <li>
                                        <div className='flex flex-col gap-[5px]'>
                                            <b>Exciting New Features!</b>
                                            <p>We’re excited to announce that new features have been added to the LMS</p>
                                            <p className='mt-5'>12:10 PM</p>
                                        </div>
                                    </li>
                                    <li>
                                        <div className='flex flex-col gap-[5px]'>
                                            <b>Welcome to Westford Uni-Online!</b>
                                            <p>Start your learning journey with us.</p>
                                            <p className='mt-5'>9:20 AM</p>
                                        </div>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </aside>
        </div>
    );
};

export default NotificationPanel;