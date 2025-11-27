import Anthropic from '@anthropic-ai/sdk';
import type { AlbumConfig, TrackPrompt } from './types.js';
import { config } from './config.js';

export class ClaudePrompter {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: config.anthropic.apiKey,
    });
  }

  async generateAlbumConcept(
    genre: string,
    theme: string,
    numberOfTracks: number
  ): Promise<{ albumTitle: string; trackTitles: string[] }> {
    const prompt = `Create a cohesive album concept with the following specifications:
- Genre: ${genre}
- Theme: ${theme}
- Number of tracks: ${numberOfTracks}

Please provide:
1. An album title
2. A list of ${numberOfTracks} track titles that tell a story or explore the theme

Format your response as JSON:
{
  "albumTitle": "Album Name Here",
  "trackTitles": ["Track 1", "Track 2", ...]
}`;

    const message = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 2000,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse album concept from Claude response');
    }

    return JSON.parse(jsonMatch[0]);
  }

  async generateTrackPrompt(
    albumConfig: AlbumConfig,
    trackTitle: string,
    trackNumber: number
  ): Promise<TrackPrompt> {
    const prompt = `You are creating track #${trackNumber} for an album with these details:
- Album: "${albumConfig.albumTitle}"
- Artist: ${albumConfig.artistName}
- Genre: ${albumConfig.genre}
- Theme: ${albumConfig.theme}
- Track Title: "${trackTitle}"

Create a detailed prompt for AI music generation that includes:
1. A vivid description of the song (mood, energy, instruments)
2. Lyrics (if not instrumental) - make them creative and fitting the theme
3. Musical tags/style descriptors (e.g., "progressive rock, electric guitar, powerful vocals")
4. Overall mood/emotion

Format your response as JSON:
{
  "title": "${trackTitle}",
  "description": "detailed song description",
  "lyrics": "full song lyrics (or empty string if instrumental)",
  "tags": "genre tags, style descriptors",
  "mood": "emotional tone and energy level"
}`;

    const message = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4000,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    const jsonMatch = content.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse track prompt from Claude response');
    }

    return JSON.parse(jsonMatch[0]);
  }

  async generateAllTrackPrompts(albumConfig: AlbumConfig): Promise<TrackPrompt[]> {
    const prompts: TrackPrompt[] = [];

    if (!albumConfig.trackTitles || albumConfig.trackTitles.length === 0) {
      throw new Error('Album config must have track titles');
    }

    for (let i = 0; i < albumConfig.trackTitles.length; i++) {
      const trackTitle = albumConfig.trackTitles[i];
      console.log(`\n🎵 Generating prompt for Track ${i + 1}: "${trackTitle}"...`);

      const trackPrompt = await this.generateTrackPrompt(
        albumConfig,
        trackTitle,
        i + 1
      );

      prompts.push(trackPrompt);
      console.log(`✅ Generated prompt for "${trackTitle}"`);

      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    return prompts;
  }

  async enhanceUserPrompt(userPrompt: string, context: string): Promise<string> {
    const prompt = `Enhance this music prompt for better AI music generation:

User's prompt: "${userPrompt}"
Context: ${context}

Make it more vivid and specific while maintaining the user's intent. Include:
- Musical style and genre tags
- Mood and energy level
- Instrumentation suggestions
- Vocal style (if applicable)

Return only the enhanced prompt text, no JSON.`;

    const message = await this.client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 1000,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    return content.text.trim();
  }
}
