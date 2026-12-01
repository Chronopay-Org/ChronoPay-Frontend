import React from 'react';
import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { ThemePreviewStrip, segments, timeToPct } from './theme-preview-strip';

describe('timeToPct', () => {
  it('converts HH:MM to percentage of the day', () => {
    expect(timeToPct('00:00')).toBe(0);
    expect(timeToPct('12:00')).toBeCloseTo(50);
  });

  it('returns NaN for malformed input', () => {
    expect(timeToPct('abc')).toBeNaN();
    expect(timeToPct('25:00')).toBeNaN();
    expect(timeToPct('10:60')).toBeNaN();
    expect(timeToPct('')).toBeNaN();
  });
});

describe('segments', () => {
  it('returns one segment for a daytime range', () => {
    const result = segments('06:00', '18:00');
    expect(result).toHaveLength(1);
    expect(result[0].left).toBeCloseTo(25);
    expect(result[0].width).toBeCloseTo(50);
  });

  it('returns two segments for an overnight range', () => {
    const result = segments('20:00', '06:00');
    expect(result).toHaveLength(2);
    expect(result[0].left).toBeCloseTo((20 / 24) * 100);
    expect(result[0].width).toBeCloseTo((4 / 24) * 100);
    expect(result[1].left).toBe(0);
    expect(result[1].width).toBeCloseTo(25);
    // Combined width is continuous across midnight
    const total = result.reduce((sum, s) => sum + s.width, 0);
    expect(total).toBeCloseTo(100 - (20 / 24) * 100 + 25);
  });

  it('returns no segments when times are equal', () => {
    expect(segments('09:00', '09:00')).toEqual([]);
  });

  it('returns no segments for malformed values', () => {
    expect(segments('xx:yy', '18:00')).toEqual([]);
    expect(segments('06:00', 'nope')).toEqual([]);
  });
});

describe('ThemePreviewStrip', () => {
  it('renders a single bar for a daytime schedule', () => {
    const { container } = render(<ThemePreviewStrip lightTime="06:00" darkTime="18:00" />);
    const bars = container.querySelectorAll('.bg-orange-400');
    expect(bars).toHaveLength(1);
    expect((bars[0] as HTMLElement).style.width).not.toMatch(/-|NaN/);
  });

  it('renders two continuous bars for an overnight schedule', () => {
    const { container } = render(<ThemePreviewStrip lightTime="20:00" darkTime="06:00" />);
    const bars = container.querySelectorAll('.bg-orange-400');
    expect(bars).toHaveLength(2);
    const widths = Array.from(bars).map((b) => parseFloat((b as HTMLElement).style.width));
    widths.forEach((w) => {
      expect(Number.isNaN(w)).toBe(false);
      expect(w).toBeGreaterThanOrEqual(0);
    });
  });

  it('renders no bars when times are equal', () => {
    const { container } = render(<ThemePreviewStrip lightTime="12:00" darkTime="12:00" />);
    expect(container.querySelectorAll('.bg-orange-400')).toHaveLength(0);
  });

  it('renders no bars with no NaN widths for malformed input', () => {
    const { container } = render(<ThemePreviewStrip lightTime="bad" darkTime="input" />);
    const bars = container.querySelectorAll('.bg-orange-400');
    expect(bars).toHaveLength(0);
    expect(container.innerHTML).not.toContain('NaN');
  });
});
