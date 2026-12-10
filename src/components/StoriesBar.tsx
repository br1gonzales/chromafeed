import type { SocialUser, StoryGroup } from '../types/social';
import { AvatarRing } from './AvatarRing';

interface StoriesBarProps {
  stories: readonly StoryGroup[];
  users: Record<string, SocialUser>;
  onOpenStory: (storyId: string) => void;
}

export function StoriesBar({ stories, users, onOpenStory }: StoriesBarProps) {
  return (
    <section
      aria-label="Stories"
      className="flex gap-4 overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/70 px-4 py-3.5"
    >
      {stories.map((story) => {
        const user = users[story.userId];
        if (!user) return null;
        return (
          <button
            key={story.id}
            type="button"
            onClick={() => onOpenStory(story.id)}
            className="flex shrink-0 flex-col items-center gap-1.5 text-center transition hover:opacity-90"
          >
            <AvatarRing user={user} size="md" hasStory seen={story.seen} />
            <span className="max-w-16 truncate text-[11px] font-medium text-zinc-300">
              {user.handle}
            </span>
          </button>
        );
      })}
    </section>
  );
}
