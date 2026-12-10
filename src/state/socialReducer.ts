import type { FeedPost, SocialUser, StoryGroup } from '../types/social';

export interface SocialState {
  posts: FeedPost[];
  stories: StoryGroup[];
  users: Record<string, SocialUser>;
}

export type SocialAction =
  | { type: 'TOGGLE_LIKE'; postId: string }
  | { type: 'LIKE_POST'; postId: string }
  | { type: 'TOGGLE_SAVE'; postId: string }
  | { type: 'ADD_COMMENT'; postId: string; authorHandle: string; text: string }
  | { type: 'CREATE_POST'; post: FeedPost }
  | { type: 'MARK_STORY_SEEN'; storyId: string }
  | { type: 'TOGGLE_FOLLOW'; userId: string };

export function socialReducer(state: SocialState, action: SocialAction): SocialState {
  switch (action.type) {
    case 'TOGGLE_LIKE':
      return {
        ...state,
        posts: state.posts.map((post) => {
          if (post.id !== action.postId) return post;
          const nextLiked = !post.likedByMe;
          return {
            ...post,
            likedByMe: nextLiked,
            likesCount: Math.max(0, post.likesCount + (nextLiked ? 1 : -1)),
          };
        }),
      };

    case 'LIKE_POST':
      return {
        ...state,
        posts: state.posts.map((post) => {
          if (post.id !== action.postId || post.likedByMe) return post;
          return {
            ...post,
            likedByMe: true,
            likesCount: post.likesCount + 1,
          };
        }),
      };

    case 'TOGGLE_SAVE':
      return {
        ...state,
        posts: state.posts.map((post) =>
          post.id === action.postId ? { ...post, savedByMe: !post.savedByMe } : post,
        ),
      };

    case 'ADD_COMMENT': {
      const trimmed = action.text.trim();
      if (!trimmed) return state;
      return {
        ...state,
        posts: state.posts.map((post) =>
          post.id === action.postId
            ? {
                ...post,
                comments: [
                  ...post.comments,
                  {
                    id: `comment-${Date.now()}-${post.comments.length}`,
                    authorHandle: action.authorHandle,
                    text: trimmed,
                    createdAt: 'Just now',
                  },
                ],
              }
            : post,
        ),
      };
    }

    case 'CREATE_POST':
      return {
        ...state,
        posts: [action.post, ...state.posts],
      };

    case 'MARK_STORY_SEEN':
      return {
        ...state,
        stories: state.stories.map((story) =>
          story.id === action.storyId ? { ...story, seen: true } : story,
        ),
      };

    case 'TOGGLE_FOLLOW': {
      const target = state.users[action.userId];
      if (!target) return state;
      const nextFollowing = !target.isFollowing;
      return {
        ...state,
        users: {
          ...state.users,
          [action.userId]: {
            ...target,
            isFollowing: nextFollowing,
            followers: Math.max(0, target.followers + (nextFollowing ? 1 : -1)),
          },
        },
      };
    }

    default:
      return state;
  }
}
