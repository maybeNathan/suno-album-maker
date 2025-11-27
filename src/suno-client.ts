import axios, { AxiosInstance } from 'axios';
import type {
  SunoGenerateRequest,
  SunoCustomGenerateRequest,
  SunoGenerateResponse,
  SunoTrack,
} from './types.js';
import { config } from './config.js';

export class SunoClient {
  private client: AxiosInstance;

  constructor() {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (config.suno.cookie) {
      headers['Cookie'] = config.suno.cookie;
    }

    if (config.suno.apiKey) {
      headers['Authorization'] = `Bearer ${config.suno.apiKey}`;
    }

    this.client = axios.create({
      baseURL: config.suno.baseUrl,
      headers,
      timeout: 60000,
    });
  }

  async generate(request: SunoGenerateRequest): Promise<SunoTrack[]> {
    try {
      const response = await this.client.post<SunoGenerateResponse>(
        '/api/generate',
        {
          ...request,
          wait_audio: true,
        }
      );

      if (!response.data.success) {
        throw new Error('Failed to generate music');
      }

      return response.data.data;
    } catch (error) {
      throw new Error(`SUNO API error: ${error}`);
    }
  }

  async customGenerate(request: SunoCustomGenerateRequest): Promise<SunoTrack[]> {
    try {
      const response = await this.client.post<SunoGenerateResponse>(
        '/api/custom_generate',
        {
          ...request,
          wait_audio: true,
        }
      );

      if (!response.data.success) {
        throw new Error('Failed to generate custom music');
      }

      return response.data.data;
    } catch (error) {
      throw new Error(`SUNO API error: ${error}`);
    }
  }

  async generateLyrics(prompt: string): Promise<string> {
    try {
      const response = await this.client.post<{ success: boolean; data: string }>(
        '/api/generate_lyrics',
        { prompt }
      );

      if (!response.data.success) {
        throw new Error('Failed to generate lyrics');
      }

      return response.data.data;
    } catch (error) {
      throw new Error(`SUNO API error: ${error}`);
    }
  }

  async getTrack(id: string): Promise<SunoTrack> {
    try {
      const response = await this.client.get<SunoTrack[]>(`/api/get?ids=${id}`);
      return response.data[0];
    } catch (error) {
      throw new Error(`SUNO API error: ${error}`);
    }
  }

  async waitForCompletion(trackId: string, maxAttempts = 60): Promise<SunoTrack> {
    for (let i = 0; i < maxAttempts; i++) {
      const track = await this.getTrack(trackId);

      if (track.status === 'complete') {
        return track;
      }

      if (track.status === 'error') {
        throw new Error(`Track generation failed: ${trackId}`);
      }

      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    throw new Error(`Track generation timed out: ${trackId}`);
  }
}
