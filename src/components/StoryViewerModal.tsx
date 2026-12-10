import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import type { SocialUser, StoryGroup } from '../types/social';
import { AvatarRing } from './AvatarRing';

interface StoryViewerModalProps {
  stories: readonly StoryGroup[];
  initialStoryId: string;
  users: Record<string, SocialUser>;
  onClose: () => void;
  onMarkSeen: (storyId: string) => void;
}

export function StoryViewerModal({
  stories,
  initialStoryId,
  users,
  onClose,
  onMarkSeen,
}: StoryViewerModalProps) {
  const startIndex = Math.max(
    0,
    stories.findIndex((s) => s.id === initialStoryId),
  );
  const [groupIndex, setGroupIndex] = useState(startIndex);
  const [slideIndex, setSlideIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const activeGroup = stories[groupIndex];
  const activeSlide = activeGroup?.slides[slideIndex];
  const author = activeGroup ? users[activeGroup.userId] : undefined;

  useEffect(() => {
    if (activeGroup && !activeGroup.seen) {
      onMarkSeen(activeGroup.id);
    }
  }, [activeGroup, onMarkSeen]);

  const goNext = () => {
    if (!activeGroup) return;
    if (slideIndex < activeGroup.slides.length - 1) {
      setSlideIndex((i) => i + 1);
      return;
    }
    if (groupIndex < stories.length - 1) {
      setGroupIndex((g) => g + 1);
      setSlideIndex(0);
      return;
    }
    onClose();
  };

  const goPrev = () => {
    if (slideIndex > 0) {
      setSlideIndex((i) => i - 1);
      return;
    }
    if (groupIndex > 0) {
      const prevGroup = stories[groupIndex - 1];
      setGroupIndex((g) => g - 1);
      setSlideIndex(Math.max(0, (prevGroup?.slides.length ?? 1) - 1));
    }
  };

  useEffect(() => {
    if (paused || !activeSlide) return;
    const timer = window.setTimeout(goNext, activeSlide.durationMs);
    return () => window.clearTimeout(timer);
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') goNext();
      if (event.key === 'ArrowLeft') goPrev();
      if (event.key === ' ') {
        event.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!activeGroup || !activeSlide || !author) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${author.handle} story viewer`}
    >
      <div className="relative flex h-[82vh] max-h-[680px] w-full max-w-sm flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-950 shadow-2xl">
        {/* Progress Segments */}
        <div className="absolute inset-x-3 top-3 z-20 flex gap-1.5">
          {activeGroup.slides.map((slide, idx) => (
            <div key={slide.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
              <div
                className={`h-full rounded-full bg-white transition-all ${
                  idx < slideIndex ? 'w-full' : idx === slideIndex ? 'w-full opacity-95' : 'w-0'
                }`}
              />
            </div>
          ))}
        </div>

        {/* Header */}
        <div className="absolute inset-x-3 top-6 z-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <AvatarRing user={author} size="sm" />
            <span className="text-xs font-semibold text-white">{author.handle}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? 'Resume story' : 'Pause story'}
              className="rounded-full bg-black/50 p-1.5 text-white hover:bg-black/75"
            >
              {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close story"
              className="rounded-full bg-black/50 p-1.5 text-white hover:bg-black/75"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <img
          src={activeSlide.mediaUrl}
          alt={activeSlide.caption}
          className="h-full w-full object-cover"
        />

        {/* Caption overlay */}
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-5 pt-14">
          <p className="text-sm font-medium text-white">{activeSlide.caption}</p>
        </div>

        {/* Nav controls */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous story"
          className="absolute top-1/2 left-2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white hover:bg-black/70"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={goNext}
          aria-label="Next story"
          className="absolute top-1/2 right-2 z-20 -translate-y-1/2 rounded-full bg-black/40 p-1.5 text-white hover:bg-black/70"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
