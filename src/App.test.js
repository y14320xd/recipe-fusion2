import { describe, expect, it } from 'vitest';
import { buildRecipeVideoUrl, normalizeRecipeSteps } from './App.jsx';

describe('recipe step helpers', () => {
  it('normalizes step objects with explicit start/end values', () => {
    const steps = [
      { text: 'step 1', start: 0, end: 15 },
      { text: 'step 2', start: 16, end: 40 }
    ];

    expect(normalizeRecipeSteps(steps)).toEqual([
      { text: 'step 1', start: 0, end: 15 },
      { text: 'step 2', start: 16, end: 40 }
    ]);
  });
});

describe('recipe video URL helper', () => {
  it('adds inline playback and step timing parameters', () => {
    const url = new URL(buildRecipeVideoUrl(
      'https://www.youtube-nocookie.com/embed/video-id',
      { start: 12, end: 34 }
    ));

    expect(url.searchParams.get('start')).toBe('12');
    expect(url.searchParams.get('end')).toBe('34');
    expect(url.searchParams.get('playsinline')).toBe('1');
  });

  it('omits an unset end time and removes any stale end parameter', () => {
    const url = new URL(buildRecipeVideoUrl(
      'https://www.youtube-nocookie.com/embed/video-id?end=90',
      { start: 0 }
    ));

    expect(url.searchParams.get('start')).toBe('0');
    expect(url.searchParams.has('end')).toBe(false);
    expect(url.searchParams.get('playsinline')).toBe('1');
  });

  it('keeps zero as an explicitly provided end time', () => {
    const url = new URL(buildRecipeVideoUrl(
      'https://www.youtube-nocookie.com/embed/video-id',
      { start: 0, end: 0 }
    ));

    expect(url.searchParams.get('end')).toBe('0');
  });
});
