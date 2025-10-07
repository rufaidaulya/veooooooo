export enum GenerationStatus {
  Idle = 'idle',
  Generating = 'generating',
  Success = 'success',
  Error = 'error',
}

export type AspectRatio = '16:9' | '9:16';

export type VeoModel = 'veo-2.0-generate-001' | 'veo-3.0-generate-001' | 'veo-3.0-fast-generate-001';

export type Resolution = '720p' | '1080p';
