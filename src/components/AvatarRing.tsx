import type { SocialUser } from '../types/social';

interface AvatarRingProps {
  user: SocialUser;
  size?: 'sm' | 'md' | 'lg';
  hasStory?: boolean;
  seen?: boolean;
}

const SIZE_CLASSES = {
  sm: 'h-9 w-9 text-xs',
  md: 'h-14 w-14 text-sm',
  lg: 'h-20 w-20 text-xl',
} as const;

export function AvatarRing({
  user,
  size = 'sm',
  hasStory = false,
  seen = false,
}: AvatarRingProps) {
  const ringClass = !hasStory
    ? 'p-0'
    : seen
      ? 'bg-zinc-700 p-[2px]'
      : 'bg-gradient-to-tr from-amber-500 via-fuchsia-500 to-cyan-400 p-[2.5px]';

  return (
    <div className={`inline-flex shrink-0 rounded-full ${ringClass}`}>
      <div
        className={`flex items-center justify-center rounded-full border-2 border-zinc-950 font-bold text-white ${SIZE_CLASSES[size]}`}
        style={{ backgroundColor: user.avatarColor }}
        aria-hidden="true"
      >
        {user.initials}
      </div>
    </div>
  );
}
