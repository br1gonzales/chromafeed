import type {
  AspectRatioPreset,
  CanvasAdjustments,
  DrawStroke,
  FilterPresetId,
} from '../types/social';

export const DEFAULT_ADJUSTMENTS: CanvasAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
  vignette: 0,
};

export interface FilterPreset {
  id: FilterPresetId;
  name: string;
  adjustments: CanvasAdjustments;
}

export const FILTER_PRESETS: readonly FilterPreset[] = [
  { id: 'original', name: 'Original', adjustments: { ...DEFAULT_ADJUSTMENTS } },
  {
    id: 'clarendon',
    name: 'Clarendon',
    adjustments: { brightness: 104, contrast: 122, saturation: 128, warmth: 4, vignette: 12 },
  },
  {
    id: 'juno',
    name: 'Juno',
    adjustments: { brightness: 106, contrast: 114, saturation: 136, warmth: 18, vignette: 18 },
  },
  {
    id: 'lark',
    name: 'Lark',
    adjustments: { brightness: 112, contrast: 94, saturation: 112, warmth: 6, vignette: 0 },
  },
  {
    id: 'gingham',
    name: 'Gingham',
    adjustments: { brightness: 108, contrast: 90, saturation: 78, warmth: 22, vignette: 15 },
  },
  {
    id: 'noir',
    name: 'Noir',
    adjustments: { brightness: 102, contrast: 135, saturation: 0, warmth: 0, vignette: 35 },
  },
];

export function buildCanvasFilterCss(adj: CanvasAdjustments): string {
  const b = Math.max(20, Math.min(200, adj.brightness));
  const c = Math.max(20, Math.min(200, adj.contrast));
  const s = Math.max(0, Math.min(220, adj.saturation));
  const w = Math.max(0, Math.min(100, adj.warmth));
  return `brightness(${b}%) contrast(${c}%) saturate(${s}%) sepia(${w}%)`;
}

export function getOutputDimensions(aspect: AspectRatioPreset): { width: number; height: number } {
  switch (aspect) {
    case '4:5':
      return { width: 720, height: 900 };
    case '16:9':
      return { width: 960, height: 540 };
    case '1:1':
    default:
      return { width: 720, height: 720 };
  }
}

export interface CropRect {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export function computeAspectCropRect(
  sourceWidth: number,
  sourceHeight: number,
  targetAspect: AspectRatioPreset,
  zoom = 1,
  panX = 0,
  panY = 0,
): CropRect {
  const dims = getOutputDimensions(targetAspect);
  const targetRatio = dims.width / dims.height;
  const srcRatio = sourceWidth / Math.max(1, sourceHeight);

  let baseW = sourceWidth;
  let baseH = sourceHeight;

  if (srcRatio > targetRatio) {
    baseW = sourceHeight * targetRatio;
  } else {
    baseH = sourceWidth / targetRatio;
  }

  const clampedZoom = Math.max(1, Math.min(3, zoom));
  const sw = baseW / clampedZoom;
  const sh = baseH / clampedZoom;

  const maxOffsetX = (sourceWidth - sw) / 2;
  const maxOffsetY = (sourceHeight - sh) / 2;

  const sx = Math.max(0, Math.min(sourceWidth - sw, (sourceWidth - sw) / 2 + panX * maxOffsetX));
  const sy = Math.max(0, Math.min(sourceHeight - sh, (sourceHeight - sh) / 2 + panY * maxOffsetY));

  return {
    sx: Math.round(sx),
    sy: Math.round(sy),
    sw: Math.round(sw),
    sh: Math.round(sh),
  };
}

export function renderStudioComposite(
  canvas: HTMLCanvasElement,
  source: CanvasImageSource & { width: number; height: number; naturalWidth?: number; naturalHeight?: number },
  options: {
    aspectRatio: AspectRatioPreset;
    adjustments: CanvasAdjustments;
    zoom: number;
    panX: number;
    panY: number;
    strokes: readonly DrawStroke[];
  },
): void {
  const { width, height } = getOutputDimensions(options.aspectRatio);
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.filter = buildCanvasFilterCss(options.adjustments);

  const srcW = source.naturalWidth || source.width || width;
  const srcH = source.naturalHeight || source.height || height;
  const crop = computeAspectCropRect(
    srcW,
    srcH,
    options.aspectRatio,
    options.zoom,
    options.panX,
    options.panY,
  );

  ctx.drawImage(source, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, width, height);
  ctx.restore();

  // Radial vignette overlay
  if (options.adjustments.vignette > 0) {
    const alpha = Math.min(0.75, (options.adjustments.vignette / 100) * 0.72);
    const radial = ctx.createRadialGradient(
      width / 2,
      height / 2,
      Math.min(width, height) * 0.25,
      width / 2,
      height / 2,
      Math.max(width, height) * 0.72,
    );
    radial.addColorStop(0, 'rgba(0,0,0,0)');
    radial.addColorStop(1, `rgba(0,0,0,${alpha.toFixed(3)})`);
    ctx.fillStyle = radial;
    ctx.fillRect(0, 0, width, height);
  }

  // Freehand canvas strokes
  for (const stroke of options.strokes) {
    if (stroke.points.length < 2) continue;
    ctx.save();
    ctx.strokeStyle = stroke.color;
    ctx.lineWidth = stroke.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    const first = stroke.points[0]!;
    ctx.moveTo(first.x * width, first.y * height);
    for (let i = 1; i < stroke.points.length; i++) {
      const pt = stroke.points[i]!;
      ctx.lineTo(pt.x * width, pt.y * height);
    }
    ctx.stroke();
    ctx.restore();
  }
}

export interface ProceduralArtwork {
  id: string;
  label: string;
  dataUri: string;
}

function encodeSvgDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const STUDIO_SAMPLE_SCENES: readonly ProceduralArtwork[] = [
  {
    id: 'sunset-coast',
    label: 'Sunset Coast',
    dataUri: encodeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
        <defs>
          <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#312e81"/>
            <stop offset="52%" stop-color="#db2777"/>
            <stop offset="100%" stop-color="#fb923c"/>
          </linearGradient>
        </defs>
        <rect width="800" height="800" fill="url(#sky)"/>
        <circle cx="400" cy="430" r="140" fill="#fde047" opacity="0.92"/>
        <path d="M0 500 Q220 450 420 510 T800 490 L800 800 L0 800 Z" fill="#1e1b4b"/>
        <path d="M0 570 Q200 540 440 590 T800 560 L800 800 L0 800 Z" fill="#0f172a"/>
        <rect x="260" y="520" width="280" height="10" rx="5" fill="#fdba74" opacity="0.65"/>
        <rect x="310" y="555" width="180" height="8" rx="4" fill="#fdba74" opacity="0.45"/>
      </svg>`,
    ),
  },
  {
    id: 'tokyo-neon',
    label: 'Neon Grid',
    dataUri: encodeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#09090b"/>
            <stop offset="100%" stop-color="#1e1b4b"/>
          </linearGradient>
        </defs>
        <rect width="800" height="800" fill="url(#bg)"/>
        <circle cx="400" cy="300" r="170" fill="#06b6d4" opacity="0.22"/>
        <circle cx="400" cy="300" r="115" fill="none" stroke="#22d3ee" stroke-width="6"/>
        <g stroke="#ec4899" stroke-width="2" opacity="0.55">
          <line x1="0" y1="520" x2="800" y2="520"/>
          <line x1="0" y1="580" x2="800" y2="580"/>
          <line x1="0" y1="650" x2="800" y2="650"/>
          <line x1="0" y1="730" x2="800" y2="730"/>
          <line x1="400" y1="490" x2="40" y2="800"/>
          <line x1="400" y1="490" x2="220" y2="800"/>
          <line x1="400" y1="490" x2="400" y2="800"/>
          <line x1="400" y1="490" x2="580" y2="800"/>
          <line x1="400" y1="490" x2="760" y2="800"/>
        </g>
        <rect x="130" y="190" width="90" height="300" fill="#18181b" stroke="#38bdf8" stroke-width="3"/>
        <rect x="570" y="150" width="110" height="340" fill="#18181b" stroke="#f472b6" stroke-width="3"/>
      </svg>`,
    ),
  },
  {
    id: 'alpine-aurora',
    label: 'Alpine Aurora',
    dataUri: encodeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
        <defs>
          <linearGradient id="night" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#042f2e"/>
            <stop offset="60%" stop-color="#0f172a"/>
            <stop offset="100%" stop-color="#020617"/>
          </linearGradient>
          <linearGradient id="ribbon" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#34d399" stop-opacity="0.7"/>
            <stop offset="50%" stop-color="#22d3ee" stop-opacity="0.75"/>
            <stop offset="100%" stop-color="#a78bfa" stop-opacity="0.65"/>
          </linearGradient>
        </defs>
        <rect width="800" height="800" fill="url(#night)"/>
        <path d="M-40 280 Q180 120 400 260 T840 200 L840 340 Q600 420 380 310 T-40 370 Z" fill="url(#ribbon)"/>
        <polygon points="0,800 220,420 460,800" fill="#0f172a"/>
        <polygon points="280,800 540,360 800,800" fill="#1e293b"/>
        <polygon points="540,360 470,480 540,455 605,485" fill="#e2e8f0" opacity="0.85"/>
        <circle cx="140" cy="120" r="4" fill="#ffffff"/>
        <circle cx="660" cy="110" r="3" fill="#ffffff"/>
        <circle cx="510" cy="95" r="3.5" fill="#ffffff"/>
      </svg>`,
    ),
  },
  {
    id: 'botanical-arch',
    label: 'Botanical Arch',
    dataUri: encodeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
        <rect width="800" height="800" fill="#fef3c7"/>
        <path d="M180 800 L180 360 A220 220 0 0 1 620 360 L620 800 Z" fill="#d97706" opacity="0.22"/>
        <path d="M240 800 L240 380 A160 160 0 0 1 560 380 L560 800 Z" fill="#065f46"/>
        <circle cx="400" cy="300" r="85" fill="#fbbf24"/>
        <ellipse cx="330" cy="540" rx="52" ry="125" transform="rotate(-24 330 540)" fill="#34d399"/>
        <ellipse cx="470" cy="540" rx="52" ry="125" transform="rotate(24 470 540)" fill="#10b981"/>
        <ellipse cx="400" cy="510" rx="45" ry="145" fill="#6ee7b7"/>
      </svg>`,
    ),
  },
];
