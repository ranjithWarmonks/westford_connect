import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { cn } from '../../lib/utils/cn';
import type { Task, Priority, User } from './types';
import { mockUsers } from './mockData';

interface CreateTaskDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

const CreateTaskDrawer: React.FC<CreateTaskDrawerProps> = ({ isOpen, onClose, onSubmit }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [priority, setPriority] = useState<Priority>('medium');
    const [dueDate, setDueDate] = useState(new Date());
    const [dueTime, setDueTime] = useState('');
    const [assignedTo, setAssignedTo] = useState<User | null>(null);
    const [location, setLocation] = useState('');

    useEffect(() => {
        if (!isOpen) {
            setTitle('');
            setDescription('');
            setPriority('medium');
            setDueDate(new Date());
            setDueTime('');
            setAssignedTo(null);
            setLocation('');
        }
    }, [isOpen]);

    const handleSubmit = () => {
        if (!title.trim() || !assignedTo) return;

        onSubmit({
            title: title.trim(),
            description: description.trim() || undefined,
            status: 'todo',
            priority,
            dueDate,
            dueTime: dueTime || undefined,
            assignedTo,
            createdBy: mockUsers[0], // Current user
            attachments: [],
            location: location || undefined,
        });

        onClose();
    };

    if (!isOpen) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex justify-end bg-black/40 transition-opacity"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-[641px] bg-[#1C2745] text-white shadow-xl h-full overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Top Border */}
                <div className="h-[6px] bg-[#232725] w-full" />

                {/* Header */}
                <div className="px-8 py-6 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-px h-5 border-2 border-[#DE4A2C] rounded-full" />
                        <h2 className="text-lg font-semibold text-white">Create Task</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-black hover:bg-[#F3F4F6] cursor-pointer transition"
                        aria-label="Close"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>

                {/* Content */}
                <div className="bg-white mx-[15px] mb-[15px] rounded-[5px] p-[38px]">
                    {/* Title */}
                    <div className="mb-6">
                        <label className="text-[15px] font-semibold text-black mb-2 block">
                            Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Enter task title"
                            className="w-full rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                        />
                    </div>

                    {/* Description */}
                    <div className="mb-6">
                        <label className="text-[15px] font-semibold text-black mb-2 block">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Enter task description"
                            rows={4}
                            className="w-full rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 resize-none"
                        />
                    </div>

                    {/* Priority */}
                    <div className="mb-6">
                        <label className="text-[15px] font-semibold text-black mb-2 block">Priority</label>
                        <div className="flex gap-[10px]">
                            {(['high', 'medium', 'low'] as Priority[]).map((p) => {
                                const colors = {
                                    high: 'bg-[#d93025]',
                                    medium: 'bg-[#ffb74d]',
                                    low: 'bg-green-600',
                                };
                                return (
                                    <button
                                        key={p}
                                        type="button"
                                        onClick={() => setPriority(p)}
                                        className={cn(
                                            'flex-1 h-[27px] rounded-[25px] px-[20px] py-[5px] text-[14px] font-semibold text-white transition-all',
                                            priority === p ? colors[p] : 'border-2 border-[#cacaca] bg-transparent text-black'
                                        )}
                                    >
                                        {p.charAt(0).toUpperCase() + p.slice(1)}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Assigned To */}
                    <div className="mb-6">
                        <label className="text-[15px] font-semibold text-black mb-2 block">
                            Assigned To <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={assignedTo?.id || ''}
                            onChange={(e) => {
                                const user = mockUsers.find((u) => u.id === e.target.value);
                                setAssignedTo(user || null);
                            }}
                            className="w-full rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                        >
                            <option value="">Select a person</option>
                            {mockUsers.map((user) => (
                                <option key={user.id} value={user.id}>
                                    {user.name} - {user.position}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Due Date */}
                    <div className="mb-6">
                        <label className="text-[15px] font-semibold text-black mb-2 block">Due Date</label>
                        <input
                            type="date"
                            value={dueDate.toISOString().split('T')[0]}
                            onChange={(e) => setDueDate(new Date(e.target.value))}
                            className="w-full rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                        />
                    </div>

                    {/* Due Time */}
                    <div className="mb-6">
                        <label className="text-[15px] font-semibold text-black mb-2 block">Due Time</label>
                        <input
                            type="text"
                            value={dueTime}
                            onChange={(e) => setDueTime(e.target.value)}
                            placeholder="e.g., 11:00 AM, EOD"
                            className="w-full rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                        />
                    </div>

                    {/* Location */}
                    <div className="mb-6">
                        <label className="text-[15px] font-semibold text-black mb-2 block">Location</label>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="e.g., in Mr. Hanil's office"
                            className="w-full rounded-[5px] border border-[#E6E6E6] px-4 py-3 text-sm text-[#111827] placeholder:text-[#535352] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40"
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex items-center justify-between gap-5 mt-8">
                        <button
                            type="button"
                            onClick={onClose}
                            className="border border-[#CACACA] rounded-full px-[25px] py-[10px] text-sm font-semibold text-black hover:bg-[#F3F4F6] cursor-pointer transition min-w-[130px]"
                        >
                            Cancel
                        </button>
                        <button
                            type="button"
                            onClick={handleSubmit}
                            className="bg-[#DE4A2C] rounded-full px-[25px] py-[10px] text-sm font-semibold text-white hover:bg-[#C62828] cursor-pointer transition min-w-[130px]"
                        >
                            Create
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default CreateTaskDrawer;

