import { describe, expect, it } from 'vitest';
import {
  DEFAULT_ADJUSTMENTS,
  FILTER_PRESETS,
  buildCanvasFilterCss,
  computeAspectCropRect,
  getOutputDimensions,
} from '../utils/canvasPipeline';
import { INITIAL_POSTS, INITIAL_STORIES, INITIAL_USERS } from '../data/mockSocial';
import { socialReducer } from '../state/socialReducer';

describe('canvasPipeline', () => {
  it('builds clamped CSS filter strings for presets', () => {
    const noir = FILTER_PRESETS.find((p) => p.id === 'noir')!;
    expect(buildCanvasFilterCss(noir.adjustments)).toBe(
      'brightness(102%) contrast(135%) saturate(0%) sepia(0%)',
    );
    expect(
      buildCanvasFilterCss({
        ...DEFAULT_ADJUSTMENTS,
        brightness: 400,
        saturation: -20,
      }),
    ).toBe('brightness(200%) contrast(100%) saturate(0%) sepia(0%)');
  });

  it('computes deterministic crop rectangles across aspect ratios and zoom', () => {
    expect(getOutputDimensions('4:5')).toEqual({ width: 720, height: 900 });
    expect(getOutputDimensions('16:9')).toEqual({ width: 960, height: 540 });

    const cropSquare = computeAspectCropRect(1200, 800, '1:1', 1, 0, 0);
    expect(cropSquare).toEqual({ sx: 200, sy: 0, sw: 800, sh: 800 });

    const zoomed = computeAspectCropRect(1000, 1000, '1:1', 2, 1, -1);
    expect(zoomed.sw).toBe(500);
    expect(zoomed.sh).toBe(500);
    expect(zoomed.sx).toBe(500);
    expect(zoomed.sy).toBe(0);
  });
});

describe('socialReducer', () => {
  const baseState = {
    posts: INITIAL_POSTS,
    stories: INITIAL_STORIES,
    users: INITIAL_USERS,
  };

  it('handles toggle like and idempotent double-tap LIKE_POST', () => {
    const first = socialReducer(baseState, { type: 'LIKE_POST', postId: 'post-1' });
    const postAfterLike = first.posts.find((p) => p.id === 'post-1')!;
    expect(postAfterLike.likedByMe).toBe(true);
    expect(postAfterLike.likesCount).toBe(INITIAL_POSTS[0]!.likesCount + 1);

    // Second LIKE_POST should not double-increment
    const second = socialReducer(first, { type: 'LIKE_POST', postId: 'post-1' });
    expect(second.posts.find((p) => p.id === 'post-1')!.likesCount).toBe(
      postAfterLike.likesCount,
    );

    // TOGGLE_LIKE unlikes cleanly
    const third = socialReducer(second, { type: 'TOGGLE_LIKE', postId: 'post-1' });
    expect(third.posts.find((p) => p.id === 'post-1')!.likedByMe).toBe(false);
    expect(third.posts.find((p) => p.id === 'post-1')!.likesCount).toBe(
      INITIAL_POSTS[0]!.likesCount,
    );
  });

  it('adds trimmed comments and ignores blank submissions', () => {
    const ignored = socialReducer(baseState, {
      type: 'ADD_COMMENT',
      postId: 'post-1',
      authorHandle: 'br1.studio',
      text: '   ',
    });
    expect(ignored.posts[0]!.comments).toHaveLength(INITIAL_POSTS[0]!.comments.length);

    const added = socialReducer(baseState, {
      type: 'ADD_COMMENT',
      postId: 'post-1',
      authorHandle: 'br1.studio',
      text: '  Great color balance! ',
    });
    expect(added.posts[0]!.comments.at(-1)?.text).toBe('Great color balance!');
  });

  it('marks stories seen and toggles follow counts', () => {
    const seenState = socialReducer(baseState, {
      type: 'MARK_STORY_SEEN',
      storyId: 'story-mira',
    });
    expect(seenState.stories.find((s) => s.id === 'story-mira')?.seen).toBe(true);

    const followed = socialReducer(seenState, {
      type: 'TOGGLE_FOLLOW',
      userId: 'user-atelier',
    });
    expect(followed.users['user-atelier']?.isFollowing).toBe(true);
    expect(followed.users['user-atelier']?.followers).toBe(
      INITIAL_USERS['user-atelier']!.followers + 1,
    );
  });
});
