import { describe, it, expect, afterEach } from 'vitest';
import { FileInfo } from '../../store/commons/file-info';
import { FileRef } from '../../store/commons/file-ref';
import {
  bestVariant,
  bestVariantUrl,
  targetSourceWidth,
  MAX_PIXEL_RATIO,
  IMAGE_CATEGORIES,
  ladderWidthsForSource,
  sourceWidthWarning,
  fitScale,
} from './img.helpers';

/** Minimal FileInfo factory — only the fields the selector reads. */
function fi(wd: number, url: string, role = ''): FileInfo {
  return {
    ct: 'image/webp',
    wd,
    ht: Math.round((wd * 2) / 3),
    size: 0,
    bucket_key: { bucket: '', key: '' } as any,
    url,
    role,
    file_set_id: 'fs1',
  };
}

// A single-crop ladder (widths ascending), and a two-crop set (hero vs thumb).
const LADDER = [fi(320, 'w320'), fi(768, 'w768'), fi(1200, 'w1200'), fi(2560, 'w2560')];
const TWO_CROPS = [
  fi(768, 'hero768', 'hero'),
  fi(2560, 'hero2560', 'hero'),
  fi(400, 'thumb400', 'thumb'),
  fi(1200, 'thumb1200', 'thumb'),
];

// deviceWidth:true bypasses window.devicePixelRatio so the target == the number passed.
const dw = (role?: string) => ({ deviceWidth: true, role });

// Pin the device pixel ratio for the DPR-dependent cases (jsdom defaults to 1).
function setDpr(value: number) {
  Object.defineProperty(window, 'devicePixelRatio', { value, configurable: true });
}
afterEach(() => setDpr(1));

describe('bestVariant', () => {
  it('returns undefined for empty / missing lists', () => {
    expect(bestVariant([], 500, dw())).toBeUndefined();
    expect(bestVariant(undefined, 500, dw())).toBeUndefined();
    expect(bestVariant(null, 500, dw())).toBeUndefined();
  });

  it('picks the smallest variant whose width >= target', () => {
    expect(bestVariant(LADDER, 700, dw())?.url).toBe('w768');
    expect(bestVariant(LADDER, 768, dw())?.url).toBe('w768'); // exact match counts
    expect(bestVariant(LADDER, 769, dw())?.url).toBe('w1200');
    expect(bestVariant(LADDER, 100, dw())?.url).toBe('w320');
  });

  it('falls back to the largest when nothing is big enough (never starve a big slot)', () => {
    expect(bestVariant(LADDER, 5000, dw())?.url).toBe('w2560');
  });

  it('ignores source ordering and zero-width entries', () => {
    const messy = [fi(0, 'bad'), fi(1200, 'w1200'), fi(320, 'w320'), fi(768, 'w768')];
    expect(bestVariant(messy, 500, dw())?.url).toBe('w768');
  });

  it('filters by role (crop) before choosing a width', () => {
    expect(bestVariant(TWO_CROPS, 500, dw('hero'))?.url).toBe('hero768');
    expect(bestVariant(TWO_CROPS, 500, dw('thumb'))?.url).toBe('thumb1200');
    expect(bestVariant(TWO_CROPS, 300, dw('thumb'))?.url).toBe('thumb400');
    expect(bestVariant(TWO_CROPS, 500, dw('HERO'))?.url).toBe('hero768'); // case-insensitive
  });

  it('falls back to all variants when the requested role is absent', () => {
    // no 'mobile' crop exists -> selection runs across every variant by width
    expect(bestVariant(TWO_CROPS, 500, dw('mobile'))?.url).toBe('hero768');
  });

  it('applies the DPR multiply when deviceWidth is not set (capped at 2x)', () => {
    setDpr(2);
    // 400 CSS px * 2 (cap) = 800 target -> smallest >= 800 is w1200
    expect(bestVariant(LADDER, 400, { maxPixelRatio: 2 })?.url).toBe('w1200');
    // cap at 1x -> target 400 -> w768, even though the device is 2x
    expect(bestVariant(LADDER, 400, { maxPixelRatio: 1 })?.url).toBe('w768');
  });

  it('caps the DPR multiply at 2x even on a 3x device', () => {
    setDpr(3);
    // 400 * min(3, 2) = 800 -> w1200 (not the full 1200-target a 3x multiply would give)
    expect(bestVariant(LADDER, 400, { maxPixelRatio: 2 })?.url).toBe('w1200');
  });
});

describe('targetSourceWidth', () => {
  it('multiplies by the capped ratio and rounds up', () => {
    setDpr(2);
    expect(targetSourceWidth(361, 2)).toBe(722);
    expect(targetSourceWidth(360.5, 2)).toBe(721);
    expect(targetSourceWidth(0, 2)).toBe(0);
  });
  it('exposes a 2x default cap', () => {
    expect(MAX_PIXEL_RATIO).toBe(2);
  });
});

describe('IMAGE_CATEGORIES', () => {
  it('encodes the hero ladder: 2560 / 1920 / 1280 / 640 at 16:9, scale-down only', () => {
    const hero = IMAGE_CATEGORIES.hero;
    expect(hero.aspectRatio).toBe(16 / 9);
    expect(hero.maxWidth).toBe(2560);
    expect(hero.maxHeight).toBe(1440);
    expect(hero.onlyScaleDown).toBe(true);
    expect(ladderWidthsForSource('hero', 4000)).toEqual([2560, 1920, 1280, 640]);
  });

  it('encodes the content ladder: 1440 / 768 / 400 at 3:2, scale-down only', () => {
    const content = IMAGE_CATEGORIES.content;
    expect(content.aspectRatio).toBe(3 / 2);
    expect(content.maxWidth).toBe(1440);
    expect(content.maxHeight).toBe(960);
    expect(content.onlyScaleDown).toBe(true);
    expect(ladderWidthsForSource('content', 4000)).toEqual([1440, 768, 400]);
  });

  it('encodes the avatar category: 1:1, single 300px output, no ladder', () => {
    const avatar = IMAGE_CATEGORIES.avatar;
    expect(avatar.role).toBe('avatar');
    expect(avatar.aspectRatio).toBe(1);
    expect(avatar.maxWidth).toBe(300);
    expect(avatar.maxHeight).toBe(300);
    expect(avatar.variants).toEqual([]);
    expect(ladderWidthsForSource('avatar', 4000)).toEqual([300]);
  });

  it('clamps the ladder to the source width (never upscales)', () => {
    // A 1500px hero source: drop 2560/1920, keep 1280/640, and add the source itself as top rung.
    expect(ladderWidthsForSource('hero', 1500)).toEqual([1500, 1280, 640]);
    // A tiny source below every rung still yields one copy at the source width.
    expect(ladderWidthsForSource('content', 300)).toEqual([300]);
  });

  it('warns only when the source is below the category recommendation', () => {
    expect(sourceWidthWarning('hero', 2560)).toBeNull();
    expect(sourceWidthWarning('hero', 1000)).toContain('1920');
    expect(sourceWidthWarning('content', 1200)).toBeNull();
    expect(sourceWidthWarning('content', 800)).toContain('1200');
  });

  it('encodes the gallery category: square 1600 box, ladder 1600 / 800 / 400 (no-crop)', () => {
    const gallery = IMAGE_CATEGORIES.gallery;
    expect(gallery.role).toBe('gallery');
    expect(gallery.maxWidth).toBe(1600);
    expect(gallery.maxHeight).toBe(1600); // square box: caps the longest side for any orientation
    expect(gallery.format).toBe('webp');
    expect(gallery.onlyScaleDown).toBe(true);
    expect(ladderWidthsForSource('gallery', 4000)).toEqual([1600, 800, 400]);
  });
});

describe('fitScale', () => {
  const gallery = IMAGE_CATEGORIES.gallery; // square 1600 x 1600 box

  it('scales a large landscape down by the width-binding ratio', () => {
    // 4000x3000 into 1600 square -> width binds: 1600/4000 = 0.4 -> 1600x1200
    expect(fitScale(4000, 3000, gallery)).toBeCloseTo(0.4, 5);
    expect(Math.round(4000 * fitScale(4000, 3000, gallery))).toBe(1600);
    expect(Math.round(3000 * fitScale(4000, 3000, gallery))).toBe(1200);
  });

  it('scales a large portrait down by the height-binding ratio', () => {
    // 3000x4000 into 1600 square -> height binds: 1600/4000 = 0.4 -> 1200x1600
    expect(fitScale(3000, 4000, gallery)).toBeCloseTo(0.4, 5);
    expect(Math.round(3000 * fitScale(3000, 4000, gallery))).toBe(1200);
    expect(Math.round(4000 * fitScale(3000, 4000, gallery))).toBe(1600);
  });

  it('never upscales a source smaller than the box (factor capped at 1)', () => {
    expect(fitScale(800, 600, gallery)).toBe(1);
    expect(fitScale(1600, 1600, gallery)).toBe(1); // exactly the box
  });

  it('honours a non-square box (content is 1440 x 960)', () => {
    const content = IMAGE_CATEGORIES.content;
    // 3000x3000 square source -> height binds at 960: 960/3000 = 0.32
    expect(fitScale(3000, 3000, content)).toBeCloseTo(0.32, 5);
  });

  it('returns 1 for non-positive dimensions (degenerate input)', () => {
    expect(fitScale(0, 0, gallery)).toBe(1);
    expect(fitScale(-10, 500, gallery)).toBe(1);
  });
});

describe('bestVariantUrl', () => {
  const ref: FileRef = {
    caption: '',
    info: '',
    ct: 'image/webp',
    wd: 2560,
    ht: 1440,
    url: 'original.webp',
    role: '',
    file_set_id: 'fs1',
    num_variants: 4,
  };

  it('returns the chosen variant url', () => {
    expect(bestVariantUrl(LADDER, 700, ref, dw())).toBe('w768');
  });

  it('falls back to the FileRef url when no variants are loaded', () => {
    expect(bestVariantUrl([], 700, ref, dw())).toBe('original.webp');
    expect(bestVariantUrl(undefined, 700, ref, dw())).toBe('original.webp');
  });

  it('accepts a plain string fallback and returns "" when nothing is usable', () => {
    expect(bestVariantUrl(undefined, 700, 'plain.webp', dw())).toBe('plain.webp');
    expect(bestVariantUrl(undefined, 700, null, dw())).toBe('');
  });
});
