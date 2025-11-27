import inquirer from 'inquirer';
import type { AlbumConfig } from './types.js';
import { AlbumMaker } from './album-maker.js';
import { validateConfig } from './config.js';

export class CLI {
  private albumMaker: AlbumMaker;

  constructor() {
    this.albumMaker = new AlbumMaker();
  }

  async run(): Promise<void> {
    console.log('\n╔════════════════════════════════════════════╗');
    console.log('║      🎵 SUNO ALBUM MAKER 🎵              ║');
    console.log('║   AI-Powered Album Creation with Claude  ║');
    console.log('╚════════════════════════════════════════════╝\n');

    const configErrors = validateConfig();
    if (configErrors.length > 0) {
      console.error('❌ Configuration errors:');
      configErrors.forEach(error => console.error(`   - ${error}`));
      console.error('\nPlease check your .env file\n');
      process.exit(1);
    }

    const { action } = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: 'What would you like to do?',
        choices: [
          { name: '🎼 Create a new album', value: 'create' },
          { name: '📋 View saved album', value: 'view' },
          { name: '🚪 Exit', value: 'exit' },
        ],
      },
    ]);

    switch (action) {
      case 'create':
        await this.createAlbumFlow();
        break;
      case 'view':
        await this.viewAlbumFlow();
        break;
      case 'exit':
        console.log('\n👋 Goodbye!\n');
        process.exit(0);
    }
  }

  private async createAlbumFlow(): Promise<void> {
    console.log('\n🎨 Let\'s create your album!\n');

    const { mode } = await inquirer.prompt([
      {
        type: 'list',
        name: 'mode',
        message: 'How would you like to create your album?',
        choices: [
          {
            name: '🤖 Full AI Mode - Let Claude generate everything',
            value: 'auto',
          },
          {
            name: '✏️  Custom Mode - Provide your own details',
            value: 'custom',
          },
        ],
      },
    ]);

    let albumConfig: AlbumConfig;

    if (mode === 'auto') {
      albumConfig = await this.getAutoAlbumConfig();
    } else {
      albumConfig = await this.getCustomAlbumConfig();
    }

    const { confirm } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'confirm',
        message: 'Ready to generate your album?',
        default: true,
      },
    ]);

    if (!confirm) {
      console.log('\n❌ Album creation cancelled\n');
      return;
    }

    try {
      const album = await this.albumMaker.createAlbum(albumConfig);
      this.albumMaker.printAlbumSummary(album);
    } catch (error) {
      console.error('\n❌ Error creating album:', error);
      console.error('\n');
    }
  }

  private async getAutoAlbumConfig(): Promise<AlbumConfig> {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'artistName',
        message: 'Artist name:',
        default: 'AI Artist',
      },
      {
        type: 'input',
        name: 'genre',
        message: 'Genre (e.g., rock, pop, jazz, electronic):',
        default: 'electronic',
      },
      {
        type: 'input',
        name: 'theme',
        message: 'Album theme or concept:',
        default: 'journey through space and time',
      },
      {
        type: 'number',
        name: 'numberOfTracks',
        message: 'Number of tracks:',
        default: 5,
        validate: (input) => {
          if (input < 1) return 'Must have at least 1 track';
          if (input > 20) return 'Maximum 20 tracks';
          return true;
        },
      },
    ]);

    return {
      albumTitle: '',
      artistName: answers.artistName,
      genre: answers.genre,
      theme: answers.theme,
      numberOfTracks: answers.numberOfTracks,
      trackTitles: [],
    };
  }

  private async getCustomAlbumConfig(): Promise<AlbumConfig> {
    const answers = await inquirer.prompt([
      {
        type: 'input',
        name: 'albumTitle',
        message: 'Album title:',
        validate: (input) => (input.trim() ? true : 'Album title is required'),
      },
      {
        type: 'input',
        name: 'artistName',
        message: 'Artist name:',
        default: 'AI Artist',
      },
      {
        type: 'input',
        name: 'genre',
        message: 'Genre:',
        default: 'electronic',
      },
      {
        type: 'input',
        name: 'theme',
        message: 'Album theme:',
        default: 'an emotional journey',
      },
      {
        type: 'number',
        name: 'numberOfTracks',
        message: 'Number of tracks:',
        default: 5,
        validate: (input) => {
          if (input < 1) return 'Must have at least 1 track';
          if (input > 20) return 'Maximum 20 tracks';
          return true;
        },
      },
    ]);

    const trackTitles: string[] = [];

    const { provideTrackTitles } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'provideTrackTitles',
        message: 'Would you like to provide track titles? (Otherwise Claude will generate them)',
        default: false,
      },
    ]);

    if (provideTrackTitles) {
      console.log('\nEnter track titles:');
      for (let i = 0; i < answers.numberOfTracks; i++) {
        const { title } = await inquirer.prompt([
          {
            type: 'input',
            name: 'title',
            message: `Track ${i + 1}:`,
            validate: (input) => (input.trim() ? true : 'Track title is required'),
          },
        ]);
        trackTitles.push(title);
      }
    }

    return {
      albumTitle: answers.albumTitle,
      artistName: answers.artistName,
      genre: answers.genre,
      theme: answers.theme,
      numberOfTracks: answers.numberOfTracks,
      trackTitles: provideTrackTitles ? trackTitles : undefined,
    };
  }

  private async viewAlbumFlow(): Promise<void> {
    console.log('\n📁 View Album feature - Coming soon!\n');
    console.log('Albums are saved in the ./output directory as JSON files.\n');
  }
}
