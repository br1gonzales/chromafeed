import { useEffect, useMemo, useReducer, useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  Camera,
  Compass,
  Heart,
  Home,
  MessageCircle,
  PlusSquare,
  Search,
  User,
} from 'lucide-react';
import { AvatarRing } from './components/AvatarRing';
import { CanvasStudioModal } from './components/CanvasStudioModal';
import { FeedPostCard } from './components/FeedPostCard';
import { PostLightboxModal } from './components/PostLightboxModal';
import { StoriesBar } from './components/StoriesBar';
import { StoryViewerModal } from './components/StoryViewerModal';
import { CURRENT_USER_ID, INITIAL_POSTS, INITIAL_STORIES, INITIAL_USERS } from './data/mockSocial';
import { type SocialState, socialReducer } from './state/socialReducer';
import type { NavSection } from './types/social';

const STORAGE_KEY = 'chromafeed:state:v1';

function loadInitialState(): SocialState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw) as SocialState;
    }
  } catch {
    // Fallback to seeded state
  }
  return {
    posts: INITIAL_POSTS,
    stories: INITIAL_STORIES,
    users: INITIAL_USERS,
  };
}

export function App() {
  const [state, dispatch] = useReducer(socialReducer, undefined, loadInitialState);
  const [navSection, setNavSection] = useState<NavSection>('home');
  const [exploreQuery, setExploreQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<string>('all');
  const [profileTab, setProfileTab] = useState<'posts' | 'saved'>('posts');
  const [studioOpen, setStudioOpen] = useState(false);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(null);
  const [lightboxPostId, setLightboxPostId] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage write errors
    }
  }, [state]);

  const currentUser = state.users[CURRENT_USER_ID]!;

  const allTags = useMemo(() => {
    const set = new Set<string>();
    state.posts.forEach((p) => p.tags.forEach((t) => set.add(t)));
    return ['all', ...Array.from(set)];
  }, [state.posts]);

  const explorePosts = useMemo(() => {
    const q = exploreQuery.trim().toLowerCase();
    return state.posts.filter((post) => {
      if (selectedTag !== 'all' && !post.tags.includes(selectedTag)) {
        return false;
      }
      if (!q) return true;
      const author = state.users[post.authorId];
      return (
        post.caption.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q)) ||
        (author?.handle.toLowerCase().includes(q) ?? false)
      );
    });
  }, [exploreQuery, selectedTag, state.posts, state.users]);

  const savedPosts = useMemo(
    () => state.posts.filter((p) => p.savedByMe),
    [state.posts],
  );

  const myPosts = useMemo(
    () => state.posts.filter((p) => p.authorId === CURRENT_USER_ID),
    [state.posts],
  );

  const suggestedCreators = useMemo(
    () => Object.values(state.users).filter((u) => u.id !== CURRENT_USER_ID),
    [state.users],
  );

  const lightboxPost = lightboxPostId
    ? state.posts.find((p) => p.id === lightboxPostId) ?? null
    : null;

  const navItems: Array<{ id: NavSection; label: string; icon: typeof Home }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Compass },
    { id: 'saved', label: 'Saved', icon: Bookmark },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 pb-20 md:pb-0">
      <div className="mx-auto flex max-w-6xl">
        {/* Desktop Left Rail */}
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col justify-between border-r border-zinc-800/80 px-4 py-6 md:flex">
          <div className="space-y-6">
            <div className="flex items-center gap-2.5 px-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-500 text-white">
                <Camera className="h-5 w-5" />
              </div>
              <div>
                <span className="text-lg font-extrabold tracking-tight text-white">
                  ChromaFeed
                </span>
                <p className="text-[10px] font-medium text-zinc-400">Canvas Social Studio</p>
              </div>
            </div>

            <nav className="space-y-1" aria-label="Main navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = navSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setNavSection(item.id)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-zinc-900 font-semibold text-white'
                        : 'text-zinc-400 hover:bg-zinc-900/60 hover:text-zinc-200'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setStudioOpen(true)}
                className="mt-3 flex w-full items-center gap-3 rounded-xl bg-sky-500 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-400"
              >
                <PlusSquare className="h-5 w-5" />
                <span>Create Post</span>
              </button>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => setNavSection('profile')}
            className="flex items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900/60 p-2.5 text-left hover:bg-zinc-900"
          >
            <AvatarRing user={currentUser} size="sm" />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-white">{currentUser.handle}</p>
              <p className="truncate text-[11px] text-zinc-400">{currentUser.displayName}</p>
            </div>
          </button>
        </aside>

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 sm:px-6">
          {/* Mobile Header */}
          <div className="mb-4 flex items-center justify-between md:hidden">
            <div className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-rose-400" />
              <span className="text-base font-extrabold text-white">ChromaFeed</span>
            </div>
            <button
              type="button"
              onClick={() => setStudioOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white"
            >
              <PlusSquare className="h-4 w-4" /> Create
            </button>
          </div>

          {navSection === 'home' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-8">
                <StoriesBar
                  stories={state.stories}
                  users={state.users}
                  onOpenStory={(storyId) => setActiveStoryId(storyId)}
                />

                <div className="space-y-6">
                  {state.posts.map((post) => {
                    const author = state.users[post.authorId];
                    if (!author) return null;
                    return (
                      <FeedPostCard
                        key={post.id}
                        post={post}
                        author={author}
                        currentUserHandle={currentUser.handle}
                        isSelf={post.authorId === CURRENT_USER_ID}
                        onToggleLike={(postId) => dispatch({ type: 'TOGGLE_LIKE', postId })}
                        onDoubleTapLike={(postId) => dispatch({ type: 'LIKE_POST', postId })}
                        onToggleSave={(postId) => dispatch({ type: 'TOGGLE_SAVE', postId })}
                        onAddComment={(postId, text) =>
                          dispatch({
                            type: 'ADD_COMMENT',
                            postId,
                            authorHandle: currentUser.handle,
                            text,
                          })
                        }
                        onToggleFollow={(userId) =>
                          dispatch({ type: 'TOGGLE_FOLLOW', userId })
                        }
                        onSelectTag={(tag) => {
                          setSelectedTag(tag);
                          setNavSection('explore');
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Right Discovery Sidebar */}
              <aside className="hidden space-y-5 lg:col-span-4 lg:block">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <AvatarRing user={currentUser} size="md" />
                      <div>
                        <p className="text-sm font-bold text-white">{currentUser.handle}</p>
                        <p className="text-xs text-zinc-400">{currentUser.displayName}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStudioOpen(true)}
                      className="text-xs font-semibold text-sky-400 hover:underline"
                    >
                      New Shot
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                    Creators to Follow
                  </h2>
                  <ul className="mt-3 space-y-3">
                    {suggestedCreators.map((creator) => (
                      <li key={creator.id} className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <AvatarRing user={creator} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-white">
                              {creator.handle}
                            </p>
                            <p className="truncate text-[11px] text-zinc-400">
                              {creator.followers.toLocaleString()} followers
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({ type: 'TOGGLE_FOLLOW', userId: creator.id })
                          }
                          className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                            creator.isFollowing
                              ? 'bg-zinc-800 text-zinc-300'
                              : 'bg-sky-500/15 text-sky-400 hover:bg-sky-500/25'
                          }`}
                        >
                          {creator.isFollowing ? 'Following' : 'Follow'}
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              </aside>
            </div>
          )}

          {navSection === 'explore' && (
            <section className="space-y-5" aria-label="Explore media">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="search"
                    aria-label="Search posts and tags"
                    value={exploreQuery}
                    onChange={(e) => setExploreQuery(e.target.value)}
                    placeholder="Search creators, captions, or #tags..."
                    className="w-full rounded-2xl border border-zinc-800 bg-zinc-900 py-2.5 pr-4 pl-10 text-sm text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {allTags.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setSelectedTag(tag)}
                    className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                      selectedTag === tag
                        ? 'bg-white text-zinc-950'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tag === 'all' ? 'All Shots' : `#${tag}`}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {explorePosts.map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => setLightboxPostId(post.id)}
                    className="group relative aspect-square overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900"
                  >
                    <img
                      src={post.mediaUrls[0]}
                      alt={post.caption}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 flex items-center justify-center gap-4 bg-black/55 opacity-0 transition group-hover:opacity-100">
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-white">
                        <Heart className="h-4 w-4 fill-white" /> {post.likesCount}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-white">
                        <MessageCircle className="h-4 w-4 fill-white" /> {post.comments.length}
                      </span>
                    </div>
                  </button>
                ))}
              </div>
            </section>
          )}

          {navSection === 'saved' && (
            <section className="space-y-4" aria-label="Saved posts">
              <h1 className="text-xl font-bold text-white">Saved Collection</h1>
              {savedPosts.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-zinc-800 p-10 text-center text-sm text-zinc-400">
                  Bookmark posts in the feed to build your moodboard here.
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {savedPosts.map((post) => (
                    <button
                      key={post.id}
                      type="button"
                      onClick={() => setLightboxPostId(post.id)}
                      className="aspect-square overflow-hidden rounded-xl border border-zinc-800"
                    >
                      <img
                        src={post.mediaUrls[0]}
                        alt={post.caption}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </section>
          )}

          {navSection === 'profile' && (
            <section className="space-y-6" aria-label="User profile">
              <div className="flex flex-col gap-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 sm:flex-row sm:items-center">
                <AvatarRing user={currentUser} size="lg" hasStory />
                <div className="flex-1 space-y-2">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="flex items-center gap-1.5 text-xl font-bold text-white">
                      {currentUser.handle}
                      <BadgeCheck className="h-4 w-4 text-sky-400" />
                    </h1>
                    <button
                      type="button"
                      onClick={() => setStudioOpen(true)}
                      className="rounded-xl bg-sky-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-400"
                    >
                      + Create Canvas Post
                    </button>
                  </div>

                  <div className="flex gap-5 text-xs text-zinc-300">
                    <span>
                      <strong className="text-white">{myPosts.length}</strong> posts
                    </span>
                    <span>
                      <strong className="text-white">
                        {currentUser.followers.toLocaleString()}
                      </strong>{' '}
                      followers
                    </span>
                    <span>
                      <strong className="text-white">{currentUser.following}</strong> following
                    </span>
                  </div>

                  <p className="text-xs leading-relaxed text-zinc-400">{currentUser.bio}</p>
                </div>
              </div>

              <div className="flex gap-4 border-b border-zinc-800">
                <button
                  type="button"
                  onClick={() => setProfileTab('posts')}
                  className={`border-b-2 pb-2.5 text-xs font-semibold uppercase tracking-wider ${
                    profileTab === 'posts'
                      ? 'border-white text-white'
                      : 'border-transparent text-zinc-500'
                  }`}
                >
                  Posts ({myPosts.length})
                </button>
                <button
                  type="button"
                  onClick={() => setProfileTab('saved')}
                  className={`border-b-2 pb-2.5 text-xs font-semibold uppercase tracking-wider ${
                    profileTab === 'saved'
                      ? 'border-white text-white'
                      : 'border-transparent text-zinc-500'
                  }`}
                >
                  Saved ({savedPosts.length})
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {(profileTab === 'posts' ? myPosts : savedPosts).map((post) => (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => setLightboxPostId(post.id)}
                    className="aspect-square overflow-hidden rounded-xl border border-zinc-800"
                  >
                    <img
                      src={post.mediaUrls[0]}
                      alt={post.caption}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-zinc-800 bg-zinc-950/95 py-2.5 backdrop-blur-md md:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setNavSection(item.id)}
              aria-label={item.label}
              className={`p-2 ${
                navSection === item.id ? 'text-white' : 'text-zinc-500'
              }`}
            >
              <Icon className="h-5 w-5" />
            </button>
          );
        })}
      </nav>

      {studioOpen && (
        <CanvasStudioModal
          authorId={CURRENT_USER_ID}
          onClose={() => setStudioOpen(false)}
          onPublish={(post) => {
            dispatch({ type: 'CREATE_POST', post });
            setNavSection('home');
          }}
        />
      )}

      {activeStoryId && (
        <StoryViewerModal
          stories={state.stories}
          initialStoryId={activeStoryId}
          users={state.users}
          onClose={() => setActiveStoryId(null)}
          onMarkSeen={(storyId) => dispatch({ type: 'MARK_STORY_SEEN', storyId })}
        />
      )}

      {lightboxPost && state.users[lightboxPost.authorId] && (
        <PostLightboxModal
          post={lightboxPost}
          author={state.users[lightboxPost.authorId]!}
          currentUserHandle={currentUser.handle}
          isSelf={lightboxPost.authorId === CURRENT_USER_ID}
          onClose={() => setLightboxPostId(null)}
          onToggleLike={(postId) => dispatch({ type: 'TOGGLE_LIKE', postId })}
          onDoubleTapLike={(postId) => dispatch({ type: 'LIKE_POST', postId })}
          onToggleSave={(postId) => dispatch({ type: 'TOGGLE_SAVE', postId })}
          onAddComment={(postId, text) =>
            dispatch({
              type: 'ADD_COMMENT',
              postId,
              authorHandle: currentUser.handle,
              text,
            })
          }
          onToggleFollow={(userId) => dispatch({ type: 'TOGGLE_FOLLOW', userId })}
        />
      )}
    </div>
  );
}

export default App;
