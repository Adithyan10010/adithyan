export interface ReadingTimeEstimate {
  minutes: number;
  wordCount: number;
  label: string;
  ariaLabel: string;
}

const TECHNICAL_WPM = 180;

export function estimateReadingTime(...segments: Array<string | undefined | null>): ReadingTimeEstimate {
  const combined = segments
    .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
    .join(' ')
    .trim();

  const words = combined ? combined.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const minutes = Math.max(1, Math.ceil(wordCount / TECHNICAL_WPM));
  const label = `${minutes} min read`;
  const unit = minutes === 1 ? 'minute' : 'minutes';

  return {
    minutes,
    wordCount,
    label,
    ariaLabel: `Estimated reading time: ${minutes} ${unit} (${wordCount} words)`,
  };
}
