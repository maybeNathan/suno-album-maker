import fs from 'fs/promises';
import path from 'path';
import type { AlbumConfig, Album, AlbumTrack, TrackPrompt } from './types.js';
import { SunoClient } from './suno-client.js';
import { ClaudePrompter } from './claude-prompter.js';

export class AlbumMaker {
  private sunoClient: SunoClient;
  private claudePrompter: ClaudePrompter;

  constructor() {
    this.sunoClient = new SunoClient();
    this.claudePrompter = new ClaudePrompter();
  }

  async createAlbum(albumConfig: AlbumConfig): Promise<Album> {
    console.log(`\n🎼 Creating album: "${albumConfig.albumTitle}"`);
    console.log(`🎤 Artist: ${albumConfig.artistName}`);
    console.log(`🎸 Genre: ${albumConfig.genre}`);
    console.log(`💭 Theme: ${albumConfig.theme}`);
    console.log(`📀 Tracks: ${albumConfig.numberOfTracks}\n`);

    const album: Album = {
      config: albumConfig,
      tracks: [],
      createdAt: new Date(),
    };

    if (!albumConfig.trackTitles || albumConfig.trackTitles.length === 0) {
      console.log('📝 Generating album concept with Claude...\n');
      const concept = await this.claudePrompter.generateAlbumConcept(
        albumConfig.genre,
        albumConfig.theme,
        albumConfig.numberOfTracks
      );

      albumConfig.albumTitle = concept.albumTitle;
      albumConfig.trackTitles = concept.trackTitles;

      console.log(`✨ Album Title: "${albumConfig.albumTitle}"`);
      console.log('✨ Track List:');
      concept.trackTitles.forEach((title, i) => {
        console.log(`   ${i + 1}. ${title}`);
      });
      console.log('');
    }

    console.log('🤖 Generating track prompts with Claude...');
    const trackPrompts = await this.claudePrompter.generateAllTrackPrompts(albumConfig);

    console.log('\n🎵 Generating music with SUNO...\n');

    for (let i = 0; i < trackPrompts.length; i++) {
      const trackPrompt = trackPrompts[i];

      try {
        console.log(`\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`);
        console.log(`🎼 Track ${i + 1}/${albumConfig.numberOfTracks}: "${trackPrompt.title}"`);
        console.log(`━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`);

        console.log(`📝 Description: ${trackPrompt.description}`);
        console.log(`🏷️  Tags: ${trackPrompt.tags}`);
        console.log(`😊 Mood: ${trackPrompt.mood}\n`);

        if (trackPrompt.lyrics && trackPrompt.lyrics.trim() !== '') {
          console.log('🎤 Lyrics:');
          console.log(trackPrompt.lyrics);
          console.log('');
        }

        console.log('⏳ Sending to SUNO API...');

        const sunoTracks = await this.sunoClient.customGenerate({
          prompt: trackPrompt.description,
          tags: trackPrompt.tags,
          title: trackPrompt.title,
          make_instrumental: !trackPrompt.lyrics || trackPrompt.lyrics.trim() === '',
          wait_audio: true,
        });

        for (const sunoTrack of sunoTracks) {
          const albumTrack: AlbumTrack = {
            ...sunoTrack,
            trackNumber: i + 1,
            generatedPrompt: trackPrompt,
          };

          album.tracks.push(albumTrack);

          console.log(`✅ Generated: ${sunoTrack.title}`);
          console.log(`   ID: ${sunoTrack.id}`);
          console.log(`   Audio URL: ${sunoTrack.audio_url}`);
          console.log(`   Duration: ${sunoTrack.duration}s`);
        }

        await new Promise(resolve => setTimeout(resolve, 2000));

      } catch (error) {
        console.error(`❌ Error generating track "${trackPrompt.title}":`, error);
        console.log('⏭️  Continuing with next track...\n');
      }
    }

    await this.saveAlbum(album);

    return album;
  }

  async saveAlbum(album: Album): Promise<void> {
    const outputDir = path.join(process.cwd(), 'output');
    await fs.mkdir(outputDir, { recursive: true });

    const timestamp = album.createdAt.toISOString().replace(/[:.]/g, '-');
    const safeAlbumTitle = album.config.albumTitle.replace(/[^a-z0-9]/gi, '_');
    const fileName = `${safeAlbumTitle}_${timestamp}.json`;
    const filePath = path.join(outputDir, fileName);

    await fs.writeFile(filePath, JSON.stringify(album, null, 2));

    console.log(`\n💾 Album saved to: ${filePath}\n`);
  }

  async loadAlbum(filePath: string): Promise<Album> {
    const content = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(content);
  }

  printAlbumSummary(album: Album): void {
    console.log('\n╔════════════════════════════════════════════╗');
    console.log('║          🎼 ALBUM COMPLETE! 🎼            ║');
    console.log('╚════════════════════════════════════════════╝\n');

    console.log(`📀 Album: "${album.config.albumTitle}"`);
    console.log(`🎤 Artist: ${album.config.artistName}`);
    console.log(`🎸 Genre: ${album.config.genre}`);
    console.log(`📅 Created: ${album.createdAt.toLocaleString()}\n`);

    console.log('📋 TRACKLIST:\n');

    album.tracks.forEach((track, i) => {
      console.log(`${i + 1}. ${track.title}`);
      console.log(`   🆔 ${track.id}`);
      console.log(`   🔗 ${track.audio_url}`);
      console.log(`   ⏱️  ${track.duration}s`);
      console.log('');
    });

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  }
}
