import { useEffect, useRef, useState } from 'react';
import {
  Crop,
  Grid3x3,
  ImagePlus,
  Paintbrush,
  SlidersHorizontal,
  Undo2,
  X,
} from 'lucide-react';
import type {
  AspectRatioPreset,
  CanvasAdjustments,
  DrawStroke,
  FeedPost,
  FilterPresetId,
} from '../types/social';
import {
  DEFAULT_ADJUSTMENTS,
  FILTER_PRESETS,
  STUDIO_SAMPLE_SCENES,
  renderStudioComposite,
} from '../utils/canvasPipeline';

interface CanvasStudioModalProps {
  authorId: string;
  onClose: () => void;
  onPublish: (post: FeedPost) => void;
}

type StudioTab = 'crop' | 'filters' | 'draw';

const INK_COLORS = ['#ffffff', '#f43f5e', '#f59e0b', '#22d3ee', '#a855f7'] as const;

export function CanvasStudioModal({
  authorId,
  onClose,
  onPublish,
}: CanvasStudioModalProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);
  const activeStrokeRef = useRef<DrawStroke | null>(null);

  const [studioTab, setStudioTab] = useState<StudioTab>('filters');
  const [sourceUrl, setSourceUrl] = useState<string>(STUDIO_SAMPLE_SCENES[0]!.dataUri);
  const [imageReadyTick, setImageReadyTick] = useState(0);
  const [aspectRatio, setAspectRatio] = useState<AspectRatioPreset>('1:1');
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [showGrid, setShowGrid] = useState(true);

  const [activePreset, setActivePreset] = useState<FilterPresetId>('original');
  const [adjustments, setAdjustments] = useState<CanvasAdjustments>({
    ...DEFAULT_ADJUSTMENTS,
  });

  const [strokes, setStrokes] = useState<DrawStroke[]>([]);
  const [inkColor, setInkColor] = useState<string>(INK_COLORS[0]);
  const [inkWidth, setInkWidth] = useState(6);

  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('Canvas Studio');
  const [tagsText, setTagsText] = useState('canvas, graphics, react');

  // Load current image source into an offscreen HTMLImageElement
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
      setImageReadyTick((t) => t + 1);
    };
    img.src = sourceUrl;
  }, [sourceUrl]);

  // Re-composite HTML5 Canvas whenever parameters change
  useEffect(() => {
    const canvas = canvasRef.current;
    const img = loadedImageRef.current;
    if (!canvas || !img) return;
    renderStudioComposite(canvas, img, {
      aspectRatio,
      adjustments,
      zoom,
      panX,
      panY,
      strokes,
    });
  }, [aspectRatio, adjustments, zoom, panX, panY, strokes, imageReadyTick]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleSelectPreset = (presetId: FilterPresetId) => {
    const preset = FILTER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePreset(presetId);
    setAdjustments({ ...preset.adjustments });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceUrl(reader.result);
        setZoom(1);
        setPanX(0);
        setPanY(0);
      }
    };
    reader.readAsDataURL(file);
  };

  const getNormalizedPointer = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / Math.max(1, rect.width))),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / Math.max(1, rect.height))),
    };
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (studioTab !== 'draw') return;
    const pt = getNormalizedPointer(event);
    const nextStroke: DrawStroke = {
      color: inkColor,
      width: inkWidth,
      points: [pt],
    };
    activeStrokeRef.current = nextStroke;
    setStrokes((prev) => [...prev, nextStroke]);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (studioTab !== 'draw' || !activeStrokeRef.current) return;
    const pt = getNormalizedPointer(event);
    const updated: DrawStroke = {
      ...activeStrokeRef.current,
      points: [...activeStrokeRef.current.points, pt],
    };
    activeStrokeRef.current = updated;
    setStrokes((prev) => [...prev.slice(0, -1), updated]);
  };

  const handlePointerUp = () => {
    activeStrokeRef.current = null;
  };

  const handlePublish = (event: React.FormEvent) => {
    event.preventDefault();
    let exportedUrl = sourceUrl;
    const canvas = canvasRef.current;
    if (canvas) {
      try {
        const dataUrl = canvas.toDataURL('image/png');
        if (dataUrl && dataUrl.startsWith('data:image/png')) {
          exportedUrl = dataUrl;
        }
      } catch {
        // Fallback to sourceUrl in non-canvas environments
      }
    }

    const parsedTags = tagsText
      .split(/[\s,]+/)
      .map((t) => t.replace(/^#/, '').trim().toLowerCase())
      .filter(Boolean);

    const presetName =
      FILTER_PRESETS.find((p) => p.id === activePreset)?.name ?? 'Custom';

    const newPost: FeedPost = {
      id: `post-${Date.now()}`,
      authorId,
      location: location.trim() || undefined,
      aspectRatio,
      mediaUrls: [exportedUrl],
      filterLabel: presetName,
      caption:
        caption.trim() ||
        `Fresh export from ChromaFeed HTML5 Canvas Studio (${presetName}, ${aspectRatio}).`,
      tags: parsedTags,
      likesCount: 1,
      likedByMe: true,
      savedByMe: false,
      createdAt: 'Just now',
      comments: [],
    };

    onPublish(newPost);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="canvas-studio-title"
    >
      <div className="max-h-[92vh] w-full max-w-5xl overflow-y-auto rounded-3xl border border-zinc-800 bg-zinc-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div>
            <h2 id="canvas-studio-title" className="text-base font-bold text-white">
              Create Post — HTML5 Canvas Photo Studio
            </h2>
            <p className="text-xs text-zinc-400">
              Crop aspect ratios, tune real-time Canvas color filters, or sketch vector ink overlays.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio"
            className="rounded-full bg-zinc-800 p-2 text-zinc-300 hover:bg-zinc-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handlePublish} className="grid gap-6 p-6 lg:grid-cols-12">
          {/* Left: Live HTML5 Canvas Viewport */}
          <div className="space-y-4 lg:col-span-7">
            <div className="relative flex min-h-[340px] items-center justify-center overflow-hidden rounded-2xl border border-zinc-800 bg-black p-4">
              <div
                className={`relative overflow-hidden rounded-xl ${
                  aspectRatio === '4:5'
                    ? 'aspect-[4/5] w-72'
                    : aspectRatio === '16:9'
                      ? 'aspect-video w-full'
                      : 'aspect-square w-80 max-w-full'
                }`}
              >
                <canvas
                  ref={canvasRef}
                  aria-label="Photo studio canvas preview"
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerLeave={handlePointerUp}
                  className={`h-full w-full bg-zinc-950 object-contain ${
                    studioTab === 'draw' ? 'cursor-crosshair' : 'cursor-default'
                  }`}
                />

                {/* SVG Rule-of-Thirds Overlay */}
                {showGrid && (
                  <svg
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    aria-hidden="true"
                  >
                    <g stroke="rgba(255,255,255,0.28)" strokeWidth="0.5">
                      <line x1="33.33" y1="0" x2="33.33" y2="100" />
                      <line x1="66.66" y1="0" x2="66.66" y2="100" />
                      <line x1="0" y1="33.33" x2="100" y2="33.33" />
                      <line x1="0" y1="66.66" x2="100" y2="66.66" />
                    </g>
                  </svg>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowGrid((g) => !g)}
                aria-pressed={showGrid}
                className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-zinc-900/90 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:bg-zinc-800"
              >
                <Grid3x3 className="h-3.5 w-3.5" />
                {showGrid ? 'Grid On' : 'Grid Off'}
              </button>
            </div>

            {/* Source Selector */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {STUDIO_SAMPLE_SCENES.map((scene) => (
                  <button
                    key={scene.id}
                    type="button"
                    onClick={() => setSourceUrl(scene.dataUri)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      sourceUrl === scene.dataUri
                        ? 'border-sky-400 bg-sky-500/15 text-sky-300'
                        : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    {scene.label}
                  </button>
                ))}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700">
                <ImagePlus className="h-3.5 w-3.5" />
                Upload Photo
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Right: Studio Controls & Caption */}
          <div className="space-y-4 lg:col-span-5">
            <div className="grid grid-cols-3 gap-1 rounded-2xl bg-zinc-950 p-1">
              <button
                type="button"
                onClick={() => setStudioTab('crop')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                  studioTab === 'crop'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Crop className="h-3.5 w-3.5" /> Crop
              </button>
              <button
                type="button"
                onClick={() => setStudioTab('filters')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                  studioTab === 'filters'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" /> Filters
              </button>
              <button
                type="button"
                onClick={() => setStudioTab('draw')}
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition ${
                  studioTab === 'draw'
                    ? 'bg-zinc-800 text-white'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Paintbrush className="h-3.5 w-3.5" /> Draw ({strokes.length})
              </button>
            </div>

            {studioTab === 'crop' && (
              <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
                <div>
                  <span className="text-xs font-semibold text-zinc-400">Aspect Ratio</span>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {(['1:1', '4:5', '16:9'] as AspectRatioPreset[]).map((ratio) => (
                      <button
                        key={ratio}
                        type="button"
                        onClick={() => setAspectRatio(ratio)}
                        className={`rounded-xl border py-2 text-xs font-semibold transition ${
                          aspectRatio === ratio
                            ? 'border-sky-400 bg-sky-500/15 text-sky-300'
                            : 'border-zinc-800 text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        {ratio}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block text-xs font-medium text-zinc-300">
                  Zoom ({zoom.toFixed(1)}x)
                  <input
                    type="range"
                    min="1"
                    max="2.5"
                    step="0.1"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="mt-1 w-full accent-sky-400"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block text-xs font-medium text-zinc-300">
                    Pan X
                    <input
                      type="range"
                      min="-1"
                      max="1"
                      step="0.1"
                      value={panX}
                      onChange={(e) => setPanX(Number(e.target.value))}
                      className="mt-1 w-full accent-sky-400"
                    />
                  </label>
                  <label className="block text-xs font-medium text-zinc-300">
                    Pan Y
                    <input
                      type="range"
                      min="-1"
                      max="1"
                      step="0.1"
                      value={panY}
                      onChange={(e) => setPanY(Number(e.target.value))}
                      className="mt-1 w-full accent-sky-400"
                    />
                  </label>
                </div>
              </div>
            )}

            {studioTab === 'filters' && (
              <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
                <div className="grid grid-cols-3 gap-2">
                  {FILTER_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectPreset(preset.id)}
                      aria-pressed={activePreset === preset.id}
                      className={`rounded-xl border px-2 py-2 text-xs font-semibold transition ${
                        activePreset === preset.id
                          ? 'border-sky-400 bg-sky-500/15 text-sky-300'
                          : 'border-zinc-800 text-zinc-300 hover:border-zinc-700'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>

                <div className="space-y-2.5 pt-1">
                  {(
                    [
                      ['brightness', 'Brightness', 50, 150],
                      ['contrast', 'Contrast', 50, 150],
                      ['saturation', 'Saturation', 0, 200],
                      ['warmth', 'Warmth', 0, 100],
                      ['vignette', 'Vignette', 0, 100],
                    ] as const
                  ).map(([key, label, min, max]) => (
                    <label key={key} className="block text-xs text-zinc-300">
                      <div className="flex justify-between">
                        <span>{label}</span>
                        <span className="font-mono text-zinc-400">{adjustments[key]}</span>
                      </div>
                      <input
                        type="range"
                        min={min}
                        max={max}
                        value={adjustments[key]}
                        onChange={(e) =>
                          setAdjustments((prev) => ({
                            ...prev,
                            [key]: Number(e.target.value),
                          }))
                        }
                        className="mt-1 w-full accent-sky-400"
                      />
                    </label>
                  ))}
                </div>
              </div>
            )}

            {studioTab === 'draw' && (
              <div className="space-y-3 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-4">
                <p className="text-xs text-zinc-400">
                  Drag directly across the Canvas preview on the left to sketch freehand ink.
                </p>

                <div className="flex items-center gap-2">
                  {INK_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      onClick={() => setInkColor(hex)}
                      aria-label={`Ink color ${hex}`}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        inkColor === hex ? 'scale-110 border-sky-400' : 'border-zinc-700'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>

                <label className="block text-xs text-zinc-300">
                  Brush Size ({inkWidth}px)
                  <input
                    type="range"
                    min="2"
                    max="18"
                    value={inkWidth}
                    onChange={(e) => setInkWidth(Number(e.target.value))}
                    className="mt-1 w-full accent-sky-400"
                  />
                </label>

                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={strokes.length === 0}
                    onClick={() => setStrokes((s) => s.slice(0, -1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-200 disabled:opacity-40"
                  >
                    <Undo2 className="h-3.5 w-3.5" /> Undo Stroke
                  </button>
                  <button
                    type="button"
                    disabled={strokes.length === 0}
                    onClick={() => setStrokes([])}
                    className="rounded-xl border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-zinc-300 disabled:opacity-40"
                  >
                    Clear Ink
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3">
              <label className="block text-xs font-medium text-zinc-300">
                Caption
                <textarea
                  rows={2}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Write a caption for your shot..."
                  className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm text-white placeholder:text-zinc-500 focus:border-sky-400 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block text-xs font-medium text-zinc-300">
                  Location
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                  />
                </label>
                <label className="block text-xs font-medium text-zinc-300">
                  Tags
                  <input
                    type="text"
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-1.5 text-xs text-white focus:border-sky-400 focus:outline-none"
                  />
                </label>
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-sky-400"
            >
              Publish to Feed
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
