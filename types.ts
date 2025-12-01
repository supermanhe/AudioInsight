export interface Segment {
  startTime: number;
  endTime?: number; // Optional, inferred from next segment usually
  label: string;
  summary: string;
  keyQuotes?: string[];
}

export interface AnalysisResult {
  title: string;
  overview: string;
  segments: Segment[];
}

export interface AudioState {
  file: File | null;
  url: string | null;
  duration: number;
}
