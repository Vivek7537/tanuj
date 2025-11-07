export interface UploadedImage {
  file: File;
  previewUrl: string;
}

export interface ImagePart {
  inlineData: {
    data: string;
    mimeType: string;
  };
}

export type LightingStyle = 'studio' | 'warm' | 'natural' | 'dramatic';
export type AspectRatio = 'portrait' | 'landscape' | 'original';

export interface MergeSettings {
  backgroundBlur: boolean;
  lighting: LightingStyle;
  enhanceQuality: boolean;
  aspectRatio: AspectRatio;
  generateFullBody: boolean;
}
