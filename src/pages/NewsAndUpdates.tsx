import React, { useMemo, useState, useRef } from 'react';
import { useOutletContext } from 'react-router-dom';
import type { AppLayoutContext } from '../components/layout/AppLayout';
import CategorySidebar from '../components/news-updates/CategorySidebar';
import CreatePostDrawer from '../components/news-updates/CreatePostDrawer';
import { mockPosts, categoryLabels } from '../components/news-updates/mockData';
import PinnedPostsSidebar from '../components/news-updates/PinnedPostsSidebar';
import PostCard from '../components/news-updates/PostCard';
import SearchFilterBar from '../components/news-updates/SearchFilterBar';
import type { FilterState } from '../components/news-updates/FilterPopover';
import type { Post, PostCategory } from '../components/news-updates/types';

const NewsAndUpdates: React.FC = () => {
    const { setPageTitle } = useOutletContext<AppLayoutContext>();
    const [activeCategory, setActiveCategory] = useState<PostCategory>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'title-az' | 'title-za'>('newest');
    const [filters, setFilters] = useState<FilterState | null>(null);
    const [createPostOpen, setCreatePostOpen] = useState(false);
    const [posts, setPosts] = useState<Post[]>(mockPosts);
    const scrollableContainerRef = useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        setPageTitle('News & Updates');
    }, [setPageTitle]);

    // Create a map of post IDs to their original index in mockData
    const originalOrderMap = useMemo(() => {
        const orderMap = new Map<string, number>();
        mockPosts.forEach((post, index) => {
            orderMap.set(post.id, index);
        });
        return orderMap;
    }, []);

    // Filter and sort posts
    const filteredPosts = useMemo(() => {
        let filtered = [...posts];

        // Category filter
        if (activeCategory !== 'all') {
            filtered = filtered.filter((post) => post.category === activeCategory);
        }

        // Search filter
        if (searchTerm.trim()) {
            const query = searchTerm.trim().toLowerCase();
            filtered = filtered.filter(
                (post) =>
                    post.title.toLowerCase().includes(query) ||
                    post.content.toLowerCase().includes(query) ||
                    post.author.name.toLowerCase().includes(query) ||
                    categoryLabels[post.category].toLowerCase().includes(query)
            );
        }

        // Date range filter
        if (filters?.dateRange?.from) {
            const filterDate = new Date(filters.dateRange.from);
            filterDate.setHours(0, 0, 0, 0);
            filtered = filtered.filter((post) => {
                const postDate = new Date(post.timestamp);
                postDate.setHours(0, 0, 0, 0);
                return postDate >= filterDate;
            });
        }

        // Posted by filter
        if (filters?.postedBy && filters.postedBy.length > 0) {
            filtered = filtered.filter((post) => filters.postedBy?.includes(post.author.id));
        }

        // Audience filter
        if (filters?.audience && filters.audience.length > 0) {
            // This would need to be implemented based on post audience data
            // For now, we'll skip this filter
        }

        // Sort by original order from mockData
        filtered.sort((a, b) => {
            const indexA = originalOrderMap.get(a.id) ?? Infinity;
            const indexB = originalOrderMap.get(b.id) ?? Infinity;
            return indexA - indexB;
        });

        return filtered;
    }, [posts, activeCategory, searchTerm, filters, originalOrderMap]);

    // Get pinned posts
    const pinnedPosts = useMemo(() => {
        return posts.filter((post) => post.pinned);
    }, [posts]);

    const handlePinToggle = (postId: string) => {
        setPosts((prev) =>
            prev.map((post) => (post.id === postId ? { ...post, pinned: !post.pinned } : post))
        );
    };

    const handleReactionClick = (postId: string, reactionType: 'celebrate' | 'applaud' | 'support') => {
        setPosts((prev) =>
            prev.map((post) => {
                if (post.id === postId) {
                    const reactions = post.reactions.map((reaction) => {
                        if (reaction.type === reactionType) {
                            return {
                                ...reaction,
                                userReacted: !reaction.userReacted,
                                count: reaction.userReacted ? reaction.count - 1 : reaction.count + 1,
                            };
                        }
                        return reaction;
                    });
                    return { ...post, reactions };
                }
                return post;
            })
        );
    };

    const handleCommentSubmit = (postId: string, _comment: string) => {
        setPosts((prev) =>
            prev.map((post) => {
                if (post.id === postId) {
                    return { ...post, commentCount: post.commentCount + 1 };
                }
                return post;
            })
        );
    };

    const handleViewPost = (postId: string) => {
        // Scroll to post in main feed within the scrollable container
        const element = document.getElementById(`post-${postId}`);
        const container = scrollableContainerRef.current;
        if (element && container) {
            const containerRect = container.getBoundingClientRect();
            const elementRect = element.getBoundingClientRect();
            const scrollPosition = container.scrollTop + elementRect.top - containerRect.top;
            container.scrollTo({ top: scrollPosition, behavior: 'smooth' });
        }
    };

    const handleCreatePost = (postData: {
        title: string;
        category: PostCategory;
        content: string;
        publishDate?: string;
        ctaLabel?: string;
        ctaLink?: string;
        attachments?: Array<{ type: 'pdf' | 'link'; title: string; url: string }>;
        allowReactions?: boolean;
        showOnDashboard?: boolean;
        sendEmailNotification?: boolean;
        audience?: {
            allStaff?: boolean;
            individuals?: string[];
            groups?: string[];
        };
    }) => {
        const publishDate = postData.publishDate ? new Date(postData.publishDate) : new Date();

        const newPost: Post = {
            id: `post-${Date.now()}`,
            author: {
                id: 'current-user',
                name: 'Current User',
                role: 'Staff Member',
                avatar: mockPosts[0].author.avatar,
                availability: 'online',
            },
            category: postData.category,
            title: postData.title,
            content: postData.content,
            timestamp: publishDate.toISOString(),
            formattedDate: publishDate.toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                hour: 'numeric',
                minute: '2-digit',
            }),
            formattedDateLong: publishDate.toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }),
            pinned: postData.showOnDashboard || false,
            attachments: postData.attachments?.map((attachment, index) => ({
                ...attachment,
                id: `attachment-${Date.now()}-${index}`,
            })),
            reactions: postData.allowReactions
                ? [
                    { type: 'celebrate', count: 0, userReacted: false },
                    { type: 'applaud', count: 0, userReacted: false },
                    { type: 'support', count: 0, userReacted: false },
                ]
                : [],
            commentCount: 0,
        };

        setPosts((prev) => [newPost, ...prev]);
    };

    const handleSaveDraft = (postData: {
        title: string;
        category: PostCategory;
        content: string;
        publishDate?: string;
        ctaLabel?: string;
        ctaLink?: string;
        attachments?: Array<{ type: 'pdf' | 'link'; title: string; url: string }>;
        allowReactions?: boolean;
        showOnDashboard?: boolean;
        sendEmailNotification?: boolean;
        audience?: {
            allStaff?: boolean;
            individuals?: string[];
            groups?: string[];
        };
    }) => {
        // In a real app, this would save to a drafts storage
        console.log('Saving draft:', postData);
        // For now, we'll just close the drawer
    };

    return (
        <div className="h-full flex flex-col bg-[#E0E3E7] rounded-[10px] overflow-hidden shadow-[2px_2px_4px_0_rgba(0,0,0,0.10)]">
            {/* Search and Filter Bar */}
            <div className="bg-white px-[25px] py-[15px] border-b-2 border-[#E6E6E6]">
                <div className="flex items-center justify-center">
                    <SearchFilterBar
                        searchValue={searchTerm}
                        onSearchChange={setSearchTerm}
                        onFilterApply={(newFilters) => {
                            setFilters(newFilters);
                        }}
                        onFilterReset={() => {
                            setFilters(null);
                        }}
                        onSortChange={(sort) => {
                            setSortBy(sort);
                        }}
                        selectedSort={sortBy}
                        className="relative"
                    />
                </div>
            </div>

            <div className="flex-1 flex overflow-hidden">
                {/* Left Sidebar - Categories */}
                <CategorySidebar
                    activeCategory={activeCategory}
                    onCategoryChange={setActiveCategory}
                    onCreatePost={() => setCreatePostOpen(true)}
                />

                {/* Main Content Area */}
                <div className="flex-1 flex flex-col overflow-hidden bg-[#E6E6E6]">

                    {/* Posts Feed */}
                    <div ref={scrollableContainerRef} className="flex-1 overflow-y-auto p-[25px]">
                        <div className="flex flex-col gap-12">
                            {filteredPosts.length > 0 ? (
                                filteredPosts.map((post) => {
                                    const hasImages = post.images && post.images.length > 0;
                                    const hasBannerOrDocumentImages = hasImages && post.images?.some(
                                        (img) => img.type === 'banner' || img.type === 'document'
                                    );
                                    return (
                                        <div
                                            key={post.id}
                                            id={`post-${post.id}`}
                                            className={hasBannerOrDocumentImages ? 'w-full' : 'mx-auto max-w-full'}
                                        >
                                            <PostCard
                                                post={post}
                                                onPinToggle={handlePinToggle}
                                                onReactionClick={handleReactionClick}
                                                onCommentSubmit={handleCommentSubmit}
                                                onViewPost={handleViewPost}
                                            />
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="text-center py-12">
                                    <p className="text-[#535352] text-sm">No posts found. Try adjusting your filters or search terms.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Sidebar - Pinned Posts */}
                <div className="bg-white py-[26px] px-[25px] w-[26%] flex flex-col overflow-hidden">
                    <PinnedPostsSidebar
                        pinnedPosts={pinnedPosts}
                        onViewPost={handleViewPost}
                        onPinToggle={handlePinToggle}
                    />
                </div>
            </div>

            {/* Create Post Drawer */}
            <CreatePostDrawer
                open={createPostOpen}
                onClose={() => setCreatePostOpen(false)}
                onSubmit={handleCreatePost}
                onSaveDraft={handleSaveDraft}
            />
        </div>
    );
};

export default NewsAndUpdates;

