export interface Sample {
  slug: string;
  name: string;
  caption: string;
  seconds: number;
  audio: string;
  art: { bg: string; skin: string; mouth: string };
}
export declare const SAMPLES: Sample[];
