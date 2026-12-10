export type NavSection = 'home' | 'explore' | 'saved' | 'profile';

export type AspectRatioPreset = '1:1' | '4:5' | '16:9';

export type FilterPresetId =
  | 'original'
  | 'clarendon'
  | 'juno'
  | 'lark'
  | 'gingham'
  | 'noir';

export interface CanvasAdjustments {
  brightness: number; // 50..150, default 100
  contrast: number; // 50..150, default 100
  saturation: number; // 0..200, default 100
  warmth: number; // 0..100 (sepia/tint blend), default 0
  vignette: number; // 0..100, default 0
}

export interface NormalizedPoint {
  x: number;
  y: number;
}

export interface DrawStroke {
  color: string;
  width: number;
  points: NormalizedPoint[];
}

export interface SocialUser {
  id: string;
  handle: string;
  displayName: string;
  avatarColor: string;
  initials: string;
  bio: string;
  followers: number;
  following: number;
  isFollowing?: boolean;
  verified?: boolean;
}

export interface PostComment {
  id: string;
  authorHandle: string;
  text: string;
  createdAt: string;
}

export interface FeedPost {
  id: string;
  authorId: string;
  location?: string;
  aspectRatio: AspectRatioPreset;
  mediaUrls: string[];
  filterLabel?: string;
  caption: string;
  tags: string[];
  likesCount: number;
  likedByMe: boolean;
  savedByMe: boolean;
  createdAt: string;
  comments: PostComment[];
}

export interface StorySlide {
  id: string;
  mediaUrl: string;
  caption: string;
  durationMs: number;
}

export interface StoryGroup {
  id: string;
  userId: string;
  slides: StorySlide[];
  seen: boolean;
}
