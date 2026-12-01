import React from 'react';

interface Props {
  lightTime: string;
  darkTime: string;
}

export interface Segment {
  left: number;
  width: number;
}

const MINUTES_PER_DAY = 1440;

// Converts an HH:MM string into a percentage of the 24h day.
// Returns NaN for malformed input.
export const timeToPct = (time: string): number => {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time);
  if (!match) return NaN;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (h > 23 || m > 59) return NaN;
  return ((h * 60 + m) / MINUTES_PER_DAY) * 100;
};

// Returns the highlighted ranges between lightTime and darkTime.
// - Daytime (light < dark): one segment from light to dark.
// - Overnight (light > dark): two segments, from light to 100% and 0% to dark.
// - Equal or malformed times: no segments (zero width).
export const segments = (lightTime: string, darkTime: string): Segment[] => {
  const start = timeToPct(lightTime);
  const end = timeToPct(darkTime);

  if (!Number.isFinite(start) || !Number.isFinite(end)) return [];
  if (start === end) return [];

  if (start < end) {
    return [{ left: start, width: end - start }];
  }

  return [
    { left: start, width: 100 - start },
    { left: 0, width: end },
  ];
};

export const ThemePreviewStrip = ({ lightTime, darkTime }: Props) => {
  const ranges = segments(lightTime, darkTime);

  return (
    <div 
      className="h-2 w-full rounded-full bg-slate-800 overflow-hidden relative mt-2 border border-slate-200 dark:border-slate-700"
      aria-hidden="true"
    >
      {ranges.map((range, index) => (
        <div 
          key={index}
          className="absolute h-full bg-orange-400 transition-all"
          style={{ left: `${range.left}%`, width: `${range.width}%` }}
        />
      ))}
    </div>
  );
};
