import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { FeedPost, SocialUser } from '../types/social';
import { FeedPostCard } from './FeedPostCard';

interface PostLightboxModalProps {
  post: FeedPost;
  author: SocialUser;
  currentUserHandle: string;
  isSelf: boolean;
  onClose: () => void;
  onToggleLike: (postId: string) => void;
  onDoubleTapLike: (postId: string) => void;
  onToggleSave: (postId: string) => void;
  onAddComment: (postId: string, text: string) => void;
  onToggleFollow: (userId: string) => void;
}

export function PostLightboxModal({
  post,
  author,
  currentUserHandle,
  isSelf,
  onClose,
  onToggleLike,
  onDoubleTapLike,
  onToggleSave,
  onAddComment,
  onToggleFollow,
}: PostLightboxModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Post details by ${author.handle}`}
    >
      <div className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close post details"
          className="absolute top-3 right-3 z-20 rounded-full bg-zinc-900/90 p-2 text-zinc-200 hover:bg-zinc-800"
        >
          <X className="h-4 w-4" />
        </button>

        <FeedPostCard
          post={post}
          author={author}
          currentUserHandle={currentUserHandle}
          isSelf={isSelf}
          onToggleLike={onToggleLike}
          onDoubleTapLike={onDoubleTapLike}
          onToggleSave={onToggleSave}
          onAddComment={onAddComment}
          onToggleFollow={onToggleFollow}
        />
      </div>
    </div>
  );
}
