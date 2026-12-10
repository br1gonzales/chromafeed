import { useRef, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Send,
} from 'lucide-react';
import type { FeedPost, SocialUser } from '../types/social';
import { AvatarRing } from './AvatarRing';

interface FeedPostCardProps {
  post: FeedPost;
  author: SocialUser;
  currentUserHandle: string;
  isSelf: boolean;
  onToggleLike: (postId: string) => void;
  onDoubleTapLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onToggleFollow: (userId: string) => void;
  onSelectTag?: (tag: string) => void;
}

export function FeedPostCard({
  post,
  author,
  isSelf,
  onToggleLike,
  onDoubleTapLike,
  onToggleSave,
  onAddComment,
  onToggleFollow,
  onSelectTag,
}: FeedPostCardProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [commentText, setCommentText] = useState('');
  const [showHeartBurst, setShowHeartBurst] = useState(false);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const commentInputRef = useRef<HTMLInputElement | null>(null);

  const activeUrl = post.mediaUrls[slideIndex] ?? post.mediaUrls[0] ?? '';

  const triggerDoubleTap = () => {
    onDoubleTapLike(post.id);
    setShowHeartBurst(true);
    window.setTimeout(() => setShowHeartBurst(false), 760);
  };

  const handleCommentSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(post.id, commentText);
    setCommentText('');
  };

  const handleShare = () => {
    setCopiedNotice(true);
    window.setTimeout(() => setCopiedNotice(false), 1800);
  };

  return (
    <article className="overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900/60">
      {/* Post Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <AvatarRing user={author} size="sm" />
          <div>
            <div className="flex items-center gap-1">
              <span className="text-sm font-semibold text-white">{author.handle}</span>
              {author.verified && <BadgeCheck className="h-3.5 w-3.5 text-sky-400" />}
              <span className="text-xs text-zinc-500">• {post.createdAt}</span>
            </div>
            {post.location && <p className="text-[11px] text-zinc-400">{post.location}</p>}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {post.filterLabel && post.filterLabel !== 'Original' && (
            <span className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-[10px] font-medium text-zinc-300">
              {post.filterLabel}
            </span>
          )}
          {!isSelf && (
            <button
              type="button"
              onClick={() => onToggleFollow(author.id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                author.isFollowing
                  ? 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                  : 'text-sky-400 hover:bg-sky-500/10'
              }`}
            >
              {author.isFollowing ? 'Following' : 'Follow'}
            </button>
          )}
        </div>
      </div>

      {/* Media Viewport */}
      <div
        className="relative select-none bg-black"
        onDoubleClick={triggerDoubleTap}
        aria-label={`Photo post by ${author.handle}`}
      >
        <img
          src={activeUrl}
          alt={post.caption}
          className={`w-full object-cover ${
            post.aspectRatio === '4:5'
              ? 'aspect-[4/5]'
              : post.aspectRatio === '16:9'
                ? 'aspect-video'
                : 'aspect-square'
          }`}
        />

        {showHeartBurst && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Heart className="animate-heart-pop h-24 w-24 fill-white text-white drop-shadow-lg" />
          </div>
        )}

        {post.mediaUrls.length > 1 && (
          <>
            {slideIndex > 0 && (
              <button
                type="button"
                onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
                aria-label="Previous slide"
                className="absolute top-1/2 left-2.5 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )}
            {slideIndex < post.mediaUrls.length - 1 && (
              <button
                type="button"
                onClick={() =>
                  setSlideIndex((i) => Math.min(post.mediaUrls.length - 1, i + 1))
                }
                aria-label="Next slide"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full bg-black/60 p-1.5 text-white hover:bg-black/80"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            )}
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {post.mediaUrls.map((url, idx) => (
                <span
                  key={`${url}-${idx}`}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === slideIndex ? 'w-4 bg-white' : 'w-1.5 bg-white/45'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Action Bar */}
      <div className="px-4 pt-3 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => onToggleLike(post.id)}
              aria-label={post.likedByMe ? `Unlike post by ${author.handle}` : `Like post by ${author.handle}`}
              aria-pressed={post.likedByMe}
              className="transition hover:scale-110"
            >
              <Heart
                className={`h-6 w-6 ${
                  post.likedByMe ? 'fill-rose-500 text-rose-500' : 'text-zinc-100'
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => commentInputRef.current?.focus()}
              aria-label={`Comment on post by ${author.handle}`}
              className="text-zinc-100 transition hover:text-zinc-300"
            >
              <MessageCircle className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Share post"
              className="text-zinc-100 transition hover:text-zinc-300"
            >
              <Send className="h-5 w-5" />
            </button>
            {copiedNotice && (
              <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] text-emerald-400">
                Link copied
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(post.id)}
            aria-label={post.savedByMe ? 'Remove from saved' : 'Save post'}
            aria-pressed={post.savedByMe}
            className="transition hover:scale-110"
          >
            <Bookmark
              className={`h-6 w-6 ${
                post.savedByMe ? 'fill-amber-400 text-amber-400' : 'text-zinc-100'
              }`}
            />
          </button>
        </div>

        <p className="mt-2.5 text-sm font-semibold text-white">
          {post.likesCount.toLocaleString()} likes
        </p>

        <p className="mt-1.5 text-sm leading-relaxed text-zinc-200">
          <span className="mr-1.5 font-semibold text-white">{author.handle}</span>
          {post.caption}
        </p>

        {post.tags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {post.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSelectTag?.(tag)}
                className="text-xs font-medium text-sky-400 hover:underline"
              >
                #{tag}
              </button>
            ))}
          </div>
        )}

        {/* Comments */}
        {post.comments.length > 0 && (
          <ul className="mt-3 space-y-1.5 border-t border-zinc-800/80 pt-2.5 text-xs">
            {post.comments.map((comment) => (
              <li key={comment.id} className="flex items-baseline justify-between gap-2">
                <p className="text-zinc-300">
                  <span className="mr-1.5 font-semibold text-white">
                    {comment.authorHandle}
                  </span>
                  {comment.text}
                </p>
                <span className="shrink-0 text-[10px] text-zinc-500">{comment.createdAt}</span>
              </li>
            ))}
          </ul>
        )}

        <form onSubmit={handleCommentSubmit} className="mt-3 flex items-center gap-2 border-t border-zinc-800/80 pt-3">
          <input
            ref={commentInputRef}
            type="text"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Add a comment..."
            aria-label={`Add a comment on ${author.handle}'s post`}
            className="flex-1 bg-transparent text-xs text-white placeholder:text-zinc-500 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!commentText.trim()}
            className="text-xs font-semibold text-sky-400 disabled:opacity-35"
          >
            Post
          </button>
        </form>
      </div>
    </article>
  );
}
