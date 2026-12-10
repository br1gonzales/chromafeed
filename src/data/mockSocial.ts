import type { FeedPost, SocialUser, StoryGroup } from '../types/social';
import { STUDIO_SAMPLE_SCENES } from '../utils/canvasPipeline';

export const CURRENT_USER_ID = 'user-bruno';

export const INITIAL_USERS: Record<string, SocialUser> = {
  'user-bruno': {
    id: 'user-bruno',
    handle: 'br1.studio',
    displayName: 'Bruno Gonzales',
    avatarColor: '#f59e0b',
    initials: 'BG',
    bio: 'Frontend & Graphics Engineer • React, Three.js, Canvas & UI systems',
    followers: 1420,
    following: 284,
    verified: true,
  },
  'user-mira': {
    id: 'user-mira',
    handle: 'mira.frames',
    displayName: 'Mira Sato',
    avatarColor: '#ec4899',
    initials: 'MS',
    bio: '35mm street light & color grading notes',
    followers: 8940,
    following: 412,
    isFollowing: true,
    verified: true,
  },
  'user-tokyo': {
    id: 'user-tokyo',
    handle: 'tokyo.chroma',
    displayName: 'Kenji Takahashi',
    avatarColor: '#06b6d4',
    initials: 'KT',
    bio: 'Generative shaders & night architecture',
    followers: 12400,
    following: 198,
    isFollowing: true,
    verified: true,
  },
  'user-atelier': {
    id: 'user-atelier',
    handle: 'atelier.sol',
    displayName: 'Solena Vega',
    avatarColor: '#10b981',
    initials: 'SV',
    bio: 'Botanical spaces, sunlight & terracotta studies',
    followers: 5310,
    following: 305,
    isFollowing: false,
  },
};

const sunset = STUDIO_SAMPLE_SCENES[0]!.dataUri;
const neon = STUDIO_SAMPLE_SCENES[1]!.dataUri;
const aurora = STUDIO_SAMPLE_SCENES[2]!.dataUri;
const botanical = STUDIO_SAMPLE_SCENES[3]!.dataUri;

export const INITIAL_STORIES: StoryGroup[] = [
  {
    id: 'story-bruno',
    userId: 'user-bruno',
    seen: false,
    slides: [
      {
        id: 's-b-1',
        mediaUrl: aurora,
        caption: 'Testing custom Canvas vignette + color matrix presets',
        durationMs: 4500,
      },
    ],
  },
  {
    id: 'story-mira',
    userId: 'user-mira',
    seen: false,
    slides: [
      {
        id: 's-m-1',
        mediaUrl: sunset,
        caption: 'Golden hour gradient off Miraflores cliffs',
        durationMs: 4500,
      },
      {
        id: 's-m-2',
        mediaUrl: botanical,
        caption: 'Morning courtyard shadows before noon',
        durationMs: 4500,
      },
    ],
  },
  {
    id: 'story-tokyo',
    userId: 'user-tokyo',
    seen: false,
    slides: [
      {
        id: 's-t-1',
        mediaUrl: neon,
        caption: 'Perspective grid study — zero bitmaps, pure vector',
        durationMs: 4500,
      },
    ],
  },
  {
    id: 'story-atelier',
    userId: 'user-atelier',
    seen: true,
    slides: [
      {
        id: 's-a-1',
        mediaUrl: botanical,
        caption: 'New ceramic planter palette for December',
        durationMs: 4500,
      },
    ],
  },
];

export const INITIAL_POSTS: FeedPost[] = [
  {
    id: 'post-1',
    authorId: 'user-mira',
    location: 'Costa Verde, Lima',
    aspectRatio: '1:1',
    mediaUrls: [sunset, botanical],
    filterLabel: 'Juno',
    caption:
      'Testing warm split-toning across two frames from this week — swipe for the courtyard contrast check. #colorgrading #goldenhour',
    tags: ['colorgrading', 'goldenhour', 'photography'],
    likesCount: 342,
    likedByMe: false,
    savedByMe: false,
    createdAt: '2h ago',
    comments: [
      {
        id: 'c-1',
        authorHandle: 'tokyo.chroma',
        text: 'Horizon reflections on slide 1 look super crisp.',
        createdAt: '1h ago',
      },
    ],
  },
  {
    id: 'post-2',
    authorId: 'user-tokyo',
    location: 'Shibuya Perspective Lab',
    aspectRatio: '1:1',
    mediaUrls: [neon],
    filterLabel: 'Clarendon',
    caption:
      'Built a perspective grid composition using procedural vector geometry and neon contrast curves. #generative #ui #canvas',
    tags: ['generative', 'ui', 'canvas'],
    likesCount: 618,
    likedByMe: true,
    savedByMe: true,
    createdAt: '5h ago',
    comments: [
      {
        id: 'c-2',
        authorHandle: 'br1.studio',
        text: 'Love the cyan/magenta rim balance here.',
        createdAt: '4h ago',
      },
    ],
  },
  {
    id: 'post-3',
    authorId: 'user-bruno',
    location: 'Studio Workspace',
    aspectRatio: '1:1',
    mediaUrls: [aurora],
    filterLabel: 'Original',
    caption:
      'Alpine aurora render exported straight from the HTML5 Canvas composer. Try Create Post to crop, filter, and paint over any scene. #webgl #canvas #react',
    tags: ['webgl', 'canvas', 'react'],
    likesCount: 214,
    likedByMe: false,
    savedByMe: false,
    createdAt: '1d ago',
    comments: [],
  },
  {
    id: 'post-4',
    authorId: 'user-atelier',
    location: 'Barranco Greenhouse',
    aspectRatio: '4:5',
    mediaUrls: [botanical],
    filterLabel: 'Lark',
    caption:
      'Archway geometry + sage foliage palette ready for the weekend print drop. #architecture #design',
    tags: ['architecture', 'design'],
    likesCount: 489,
    likedByMe: false,
    savedByMe: false,
    createdAt: '2d ago',
    comments: [
      {
        id: 'c-3',
        authorHandle: 'mira.frames',
        text: 'The ochre arch against deep emerald works so well.',
        createdAt: '1d ago',
      },
    ],
  },
];
