export interface SunoGenerateRequest {
  prompt: string;
  make_instrumental?: boolean;
  wait_audio?: boolean;
}

export interface SunoCustomGenerateRequest {
  prompt: string;
  tags: string;
  title: string;
  make_instrumental?: boolean;
  wait_audio?: boolean;
}

export interface SunoTrack {
  id: string;
  title: string;
  image_url: string;
  lyric: string;
  audio_url: string;
  video_url: string;
  created_at: string;
  model_name: string;
  status: string;
  gpt_description_prompt: string;
  prompt: string;
  type: string;
  tags: string;
  duration: number;
}

export interface SunoGenerateResponse {
  success: boolean;
  data: SunoTrack[];
}

export interface AlbumConfig {
  albumTitle: string;
  artistName: string;
  genre: string;
  theme: string;
  numberOfTracks: number;
  trackTitles?: string[];
}

export interface TrackPrompt {
  title: string;
  description: string;
  lyrics?: string;
  tags: string;
  mood: string;
}

export interface AlbumTrack extends SunoTrack {
  trackNumber: number;
  generatedPrompt: TrackPrompt;
}

export interface Album {
  config: AlbumConfig;
  tracks: AlbumTrack[];
  createdAt: Date;
}
