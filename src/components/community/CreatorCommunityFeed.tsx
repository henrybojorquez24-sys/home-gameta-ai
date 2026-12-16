import React, { useState } from 'react';
import {
  ArrowBigUp,
  ArrowBigDown,
  MessageSquare,
  Share2,
  DollarSign,
  Lock,
  Unlock,
  ShieldCheck,
  Sparkles,
  PlusCircle,
  Heart,
  CheckCircle2,
} from 'lucide-react';
import { FeedPost } from '../../types';
import { sampleFeedPosts } from '../../data/mockData';

interface CreatorCommunityFeedProps {
  userTier?: 'free' | 'pro' | 'vip';
  onUpgradePlan?: () => void;
}

export const CreatorCommunityFeed: React.FC<CreatorCommunityFeedProps> = ({
  userTier = 'pro',
  onUpgradePlan,
}) => {
  const [posts, setPosts] = useState<FeedPost[]>(sampleFeedPosts);
  const [selectedSubreddit, setSelectedSubreddit] = useState<string>('all');
  const [activeTipPost, setActiveTipPost] = useState<FeedPost | null>(null);
  const [tipAmount, setTipAmount] = useState<number>(5);
  const [tipSentSuccess, setTipSentSuccess] = useState<boolean>(false);
  const [commentInput, setCommentInput] = useState<{ [postId: string]: string }>({});
  const [showNewPostModal, setShowNewPostModal] = useState<boolean>(false);
  const [newPostTitle, setNewPostTitle] = useState<string>('');
  const [newPostSnippet, setNewPostSnippet] = useState<string>('');
  const [newPostTier, setNewPostTier] = useState<'free' | 'pro' | 'vip'>('free');

  // Upvote / Downvote logic (Reddit style)
  const handleVote = (id: string, direction: 1 | -1) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== id) return post;
        const currentVote = post.userVote;
        let newVote: 1 | -1 | 0 = 0;
        let delta = 0;

        if (currentVote === direction) {
          // Toggle off
          newVote = 0;
          delta = -direction;
        } else {
          // Switch vote
          newVote = direction;
          delta = direction - currentVote;
        }

        return {
          ...post,
          userVote: newVote,
          upvotes: post.upvotes + delta,
        };
      })
    );
  };

  // Tipping logic (OnlyFans creator style)
  const handleSendTip = () => {
    if (!activeTipPost) return;
    setTipSentSuccess(true);
    setPosts((prev) =>
      prev.map((p) =>
        p.id === activeTipPost.id ? { ...p, tipsEarned: p.tipsEarned + tipAmount } : p
      )
    );
    setTimeout(() => {
      setTipSentSuccess(false);
      setActiveTipPost(null);
    }, 2000);
  };

  // Add Comment logic
  const handleAddComment = (postId: string) => {
    const text = commentInput[postId]?.trim();
    if (!text) return;
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p))
    );
    setCommentInput((prev) => ({ ...prev, [postId]: '' }));
  };

  // Create New Post logic
  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim()) return;

    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      author: {
        name: 'You (Creator Pro)',
        handle: '@creator_you',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&q=80',
        isVerified: true,
        isPro: true,
      },
      community: 'r/CanvaTemplates',
      title: newPostTitle,
      contentSnippet: newPostSnippet,
      imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
      upvotes: 1,
      userVote: 1,
      commentsCount: 0,
      tipsEarned: 0,
      tierRequired: newPostTier,
      timestamp: 'Just now',
      tags: ['New Creation', newPostTier === 'pro' ? 'Pro Exclusive' : 'Public'],
    };

    setPosts([newPost, ...posts]);
    setNewPostTitle('');
    setNewPostSnippet('');
    setShowNewPostModal(false);
  };

  const filteredPosts =
    selectedSubreddit === 'all'
      ? posts
      : posts.filter((p) => p.community.toLowerCase().includes(selectedSubreddit.toLowerCase()));

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Feed Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-neutral-400">
            <span>Community Feed</span>
            <span aria-hidden="true">·</span>
            <span>Reddit Discovery & Creator Club</span>
          </div>
          <h2 className="text-xl font-bold tracking-tight text-neutral-100 mt-0.5">
            Creator Feed & Monetized Media Hub
          </h2>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowNewPostModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-colors shadow-sm"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Publish Design / Post</span>
          </button>
        </div>
      </div>

      {/* Subreddit / Category Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {[
          { id: 'all', label: 'All Feeds' },
          { id: 'CanvaTemplates', label: 'r/CanvaTemplates' },
          { id: 'ProCreators', label: 'r/ProCreators (Exclusive)' },
          { id: 'DocumentScanner', label: 'r/DocumentScanner' },
        ].map((sub) => (
          <button
            key={sub.id}
            onClick={() => setSelectedSubreddit(sub.id)}
            className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors border ${
              selectedSubreddit === sub.id
                ? 'bg-neutral-800 border-neutral-700 text-neutral-100'
                : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-neutral-200'
            }`}
          >
            {sub.label}
          </button>
        ))}
      </div>

      {/* Feed Posts List */}
      <div className="space-y-4">
        {filteredPosts.map((post) => {
          const isLocked =
            (post.tierRequired === 'pro' && userTier === 'free') ||
            (post.tierRequired === 'vip' && userTier !== 'vip');

          return (
            <div
              key={post.id}
              className="bg-neutral-900/90 border border-neutral-800 hover:border-neutral-750 rounded-xl overflow-hidden transition-colors flex"
            >
              {/* Reddit Style Vote Column */}
              <div className="w-12 bg-neutral-950/60 flex flex-col items-center py-4 border-r border-neutral-850 shrink-0">
                <button
                  onClick={() => handleVote(post.id, 1)}
                  className={`p-1 rounded hover:bg-neutral-800 transition-colors ${
                    post.userVote === 1 ? 'text-amber-500' : 'text-neutral-400'
                  }`}
                  aria-label="Upvote"
                >
                  <ArrowBigUp className="w-6 h-6" fill={post.userVote === 1 ? 'currentColor' : 'none'} />
                </button>
                <span
                  className={`text-xs font-mono font-bold my-1 ${
                    post.userVote === 1
                      ? 'text-amber-500'
                      : post.userVote === -1
                      ? 'text-indigo-400'
                      : 'text-neutral-300'
                  }`}
                >
                  {post.upvotes}
                </span>
                <button
                  onClick={() => handleVote(post.id, -1)}
                  className={`p-1 rounded hover:bg-neutral-800 transition-colors ${
                    post.userVote === -1 ? 'text-indigo-500' : 'text-neutral-400'
                  }`}
                  aria-label="Downvote"
                >
                  <ArrowBigDown className="w-6 h-6" fill={post.userVote === -1 ? 'currentColor' : 'none'} />
                </button>
              </div>

              {/* Post Content Area */}
              <div className="p-4 sm:p-5 flex-1 space-y-3">
                {/* Meta header (Zero-Pill discipline) */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-neutral-400">
                    <span className="font-semibold text-neutral-200">{post.community}</span>
                    <span aria-hidden="true">·</span>
                    <span>Posted by {post.author.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.timestamp}</span>
                  </div>

                  {/* Tier status */}
                  <div className="text-xs font-mono">
                    {post.tierRequired === 'free' ? (
                      <span className="text-emerald-400">Public Free</span>
                    ) : (
                      <span className="text-amber-400 flex items-center gap-1 font-semibold">
                        <Lock className="w-3 h-3" /> {post.tierRequired.toUpperCase()} ONLY
                      </span>
                    )}
                  </div>
                </div>

                {/* Post Title */}
                <h3 className="text-base font-bold text-neutral-100 hover:text-indigo-300 transition-colors cursor-pointer">
                  {post.title}
                </h3>

                {/* Post Text Description */}
                <p className="text-xs text-neutral-300 leading-relaxed">
                  {post.contentSnippet}
                </p>

                {/* Media Image / OnlyFans Locked Teaser */}
                {post.imageUrl && (
                  <div className="relative rounded-lg overflow-hidden border border-neutral-800 bg-neutral-950 aspect-video max-h-80 w-full">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className={`w-full h-full object-cover ${isLocked ? 'blur-xl scale-105' : ''}`}
                    />

                    {isLocked && (
                      <div className="absolute inset-0 bg-neutral-950/70 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-3">
                        <div className="w-12 h-12 rounded-full bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
                          <Lock className="w-6 h-6" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-neutral-100">
                            Exclusive Creator Content
                          </h4>
                          <p className="text-xs text-neutral-400 max-w-sm mt-1">
                            This layered design template and high-res scan pack is reserved for Pro and VIP members.
                          </p>
                        </div>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            onClick={onUpgradePlan}
                            className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs rounded-md shadow-md transition-colors"
                          >
                            Unlock with Pro ($9.99/mo)
                          </button>
                          <button
                            onClick={() => setActiveTipPost(post)}
                            className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-medium text-xs rounded-md transition-colors"
                          >
                            Tip to Unlock
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Footer Controls: Comments, Tips, Share */}
                <div className="flex items-center justify-between pt-2 border-t border-neutral-850 text-xs">
                  <div className="flex items-center gap-4 text-neutral-400">
                    <div className="flex items-center gap-1.5">
                      <MessageSquare className="w-4 h-4" />
                      <span>{post.commentsCount} comments</span>
                    </div>

                    <button
                      onClick={() => setActiveTipPost(post)}
                      className="flex items-center gap-1 text-rose-400 hover:text-rose-300 font-medium transition-colors"
                    >
                      <Heart className="w-4 h-4" />
                      <span>Tip Creator (${post.tipsEarned})</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard?.writeText(window.location.href);
                      }}
                      className="text-neutral-400 hover:text-neutral-200 transition-colors flex items-center gap-1"
                    >
                      <Share2 className="w-3.5 h-3.5" /> Share
                    </button>
                  </div>
                </div>

                {/* Inline Comment Input Box */}
                <div className="pt-2 flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Add a comment or feedback on this design..."
                    value={commentInput[post.id] || ''}
                    onChange={(e) =>
                      setCommentInput({ ...commentInput, [post.id]: e.target.value })
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleAddComment(post.id);
                    }}
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded px-3 py-1.5 text-xs text-neutral-200 focus:outline-none focus:border-neutral-600"
                  />
                  <button
                    onClick={() => handleAddComment(post.id)}
                    className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 text-xs rounded font-medium transition-colors"
                  >
                    Post
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tip Creator Modal (OnlyFans style creator tipping) */}
      {activeTipPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl max-w-sm w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs text-rose-400 font-semibold uppercase tracking-wider">
                  Direct Creator Support
                </span>
                <h3 className="text-sm font-bold text-neutral-100 mt-1">
                  Send Tip to {activeTipPost.author.name}
                </h3>
              </div>
              <button
                onClick={() => setActiveTipPost(null)}
                className="text-neutral-400 hover:text-neutral-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              <label className="text-xs text-neutral-400">Select Amount ($ USD)</label>
              <div className="grid grid-cols-4 gap-2">
                {[2, 5, 10, 25].map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setTipAmount(amt)}
                    className={`py-2 text-xs font-mono font-bold rounded border ${
                      tipAmount === amt
                        ? 'bg-rose-950/80 border-rose-600 text-rose-200'
                        : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:text-neutral-200'
                    }`}
                  >
                    ${amt}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleSendTip}
              className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-md transition-colors shadow-lg"
            >
              Send ${tipAmount}.00 Tip via Mercado Pago Secure
            </button>

            {tipSentSuccess && (
              <div className="bg-emerald-950 border border-emerald-800 text-emerald-300 text-xs p-2 rounded text-center flex items-center justify-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Tip transmitted! Creator stats updated in real-time.</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Post Creator Modal */}
      {showNewPostModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <form
            onSubmit={handleCreatePost}
            className="bg-neutral-900 border border-neutral-800 rounded-xl max-w-lg w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">
                  Publishing Suite
                </span>
                <h3 className="text-base font-bold text-neutral-100 mt-0.5">
                  Drop New Design or Scan Project
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowNewPostModal(false)}
                className="text-neutral-400 hover:text-neutral-200"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400 block mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Modernist Brand Kit & Vector Presets"
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-xs text-neutral-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Description / Notes</label>
                <textarea
                  rows={3}
                  placeholder="Describe your design layers, export formats, or scanning details..."
                  value={newPostSnippet}
                  onChange={(e) => setNewPostSnippet(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded p-2 text-xs text-neutral-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs text-neutral-400 block mb-1">Access Gate</label>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  {(['free', 'pro', 'vip'] as const).map((tier) => (
                    <button
                      type="button"
                      key={tier}
                      onClick={() => setNewPostTier(tier)}
                      className={`py-2 text-center uppercase font-bold rounded border ${
                        newPostTier === tier
                          ? 'bg-neutral-800 border-neutral-600 text-neutral-100'
                          : 'bg-neutral-950 border-neutral-850 text-neutral-400'
                      }`}
                    >
                      {tier}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewPostModal(false)}
                className="px-3 py-1.5 bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs rounded transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded transition-colors"
              >
                Publish to Community
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
