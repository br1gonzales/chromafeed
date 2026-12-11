# ChromaFeed — Social Photo Feed & HTML5 Canvas Studio

**Live Demo:** https://br1gonzales.github.io/chromafeed/

An Instagram-inspired visual social client built with **React 19**, **TypeScript**, **HTML5 2D Canvas**, **SVG overlays**, and **Tailwind CSS v4**. Features an interactive HTML5 Canvas Photo Studio for real-time aspect cropping, filter presets, vignette blending, and freehand vector drawing.

## Features

- **HTML5 Canvas Photo Studio (`CanvasStudioModal.tsx` & `canvasPipeline.ts`)**:
  - Upload local images or compose from offline-safe procedural vector scenes (`Sunset Coast`, `Neon Grid`, `Alpine Aurora`, `Botanical Arch`).
  - Interactive **Crop & Frame** (`1:1`, `4:5`, `16:9` aspect ratios, zoom `1.0x–2.5x`, pan offsets) with a toggleable **SVG rule-of-thirds overlay**.
  - **Real-time Filter Presets & Tone Sliders** (`Original`, `Clarendon`, `Juno`, `Lark`, `Gingham`, `Noir`, plus `Brightness`, `Contrast`, `Saturation`, `Warmth`, and radial `Vignette`).
  - **Freehand Canvas Brush Overlay**: Draw directly on normalized canvas coordinates with color swatches, brush thickness slider, and undo/clear stack, then export to PNG (`toDataURL`) straight into the feed.
- **Interactive Stories Tray & Viewer (`StoriesBar.tsx`, `StoryViewerModal.tsx`)**:
  - Multi-segment progress bars, pause/resume controls, keyboard navigation (`ArrowLeft`, `ArrowRight`, `Space`, `Escape`), and automatic seen-ring transitions.
- **Social Feed, Carousels, Explore & Profile (`FeedPostCard.tsx`, `socialReducer.ts`)**:
  - Multi-slide post carousel, double-click heart animation, optimistic likes/saves, live inline comments, hashtag filtering in Explore, Saved collection, and `localStorage` state persistence.

## Tech Stack

- **UI**: React 19, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), Tailwind CSS v4, Lucide React
- **Graphics**: HTML5 2D Canvas (`drawImage`, `createRadialGradient`, `filter`, `toDataURL`), inline SVG overlays & procedural scenes
- **Testing & Build**: Vite 6, Vitest, React Testing Library, jsdom, GitHub Actions CI

## Getting Started

```bash
npm install
npm run dev
```

## Reproducible Verification Steps

1. **Typecheck**:
   ```bash
   npm run typecheck
   ```
   Expected: exits with code `0` and zero TypeScript errors.
2. **Automated Test Suite**:
   ```bash
   npm test
   ```
   Expected: runs `canvasAndState.test.ts` and `App.test.tsx`, verifying CSS filter builders, crop rectangle geometry, reducer transitions (likes, double-tap idempotency, comments, story seen state, follows), story playback, Explore tag filtering, and publishing from the Canvas Studio.
3. **Production Build**:
   ```bash
   npm run build
   ```
   Expected: outputs optimized `dist/` bundle via `tsc --noEmit && vite build`.
4. **Interactive Visual Check**:
   - Open `Create Post` -> pick `Juno`, adjust `Vignette`, switch to `Draw` and sketch on the canvas, switch to `Crop` (`4:5`), add a caption, and click `Publish to Feed` -> verify the exported composite post renders at the top of the Home feed and in `Profile`.
