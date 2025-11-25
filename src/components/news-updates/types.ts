export type PostCategory =
    | 'all'
    | 'hr-update'
    | 'staff-recognition'
    | 'it-system-updates'
    | 'events-activities'
    | 'policy-updates'
    | 'general'
    | 'ceo-messages';

export type PostAuthor = {
    id: string;
    name: string;
    role: string;
    avatar: string;
    availability: 'online' | 'away' | 'busy' | 'offline';
};

export type PostImage = {
    type: 'avatar' | 'banner' | 'document';
    url: string;
    alt?: string;
    width?: number;
    height?: number;
};

export type PostAttachment = {
    id: string;
    type: 'pdf' | 'link';
    title: string;
    url: string;
};

export type PostReaction = {
    type: 'celebrate' | 'applaud' | 'support';
    count: number;
    userReacted: boolean;
};

export type Post = {
    id: string;
    author: PostAuthor;
    category: PostCategory;
    title: string;
    content: string;
    timestamp: string;
    formattedDate: string;
    formattedDateLong?: string;
    pinned: boolean;
    images?: PostImage[];
    attachments?: PostAttachment[];
    reactions: PostReaction[];
    commentCount: number;
    allowReactions?: boolean;
};

export type SortOption = {
    value: string;
    label: string;
};

