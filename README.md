# 🎵 SUNO Album Maker

Create entire albums of AI-generated music using SUNO's API with Claude-powered prompts!

This application combines the power of Claude AI for creative prompt generation with SUNO's music generation capabilities to help you create complete albums with cohesive themes, professional track lists, and unique songs.

## ✨ Features

- 🤖 **AI-Powered Album Concepts**: Claude generates album titles, track lists, and themes
- 🎼 **Smart Track Prompts**: Each song gets a carefully crafted prompt tailored to the album's theme
- 🎤 **Automatic Lyrics**: Claude writes lyrics that fit your album's story and genre
- 🎸 **Full Customization**: Control genre, theme, and track count, or let AI decide everything
- 💾 **Album Archive**: Save all album metadata, prompts, and SUNO track IDs for later reference
- 📋 **Interactive CLI**: Easy-to-use command-line interface with guided workflows

## 📋 Prerequisites

- Node.js 18+ installed
- A SUNO account and API access (see [Getting SUNO API Access](#getting-suno-api-access))
- An Anthropic API key for Claude

## 🚀 Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yourusername/suno-album-maker.git
   cd suno-album-maker
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure your environment**:
   ```bash
   cp .env.example .env
   ```

4. **Edit `.env` with your API credentials**:
   ```env
   # SUNO API Configuration
   SUNO_COOKIE=your_suno_cookie_here
   SUNO_BASE_URL=http://localhost:3000

   # Claude API Configuration
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   ```

## 🔑 Getting SUNO API Access

Since SUNO doesn't have an official public API yet, you'll need to use one of these methods:

### Option 1: Self-Hosted SUNO API (Recommended)

Use the open-source [suno-api](https://github.com/gcui-art/suno-api) proxy:

1. Clone the suno-api repository:
   ```bash
   git clone https://github.com/gcui-art/suno-api.git
   cd suno-api
   ```

2. Get your SUNO cookie:
   - Log in to [suno.ai](https://suno.ai)
   - Open browser DevTools (F12)
   - Go to Application/Storage → Cookies
   - Copy the entire cookie string

3. Set up the API:
   ```bash
   npm install
   export SUNO_COOKIE="your_cookie_here"
   npm start
   ```

4. The API will run at `http://localhost:3000`

### Option 2: Third-Party API Services

You can also use commercial API providers:
- [SunoAPI.org](https://sunoapi.org/)
- [API.box](https://api.box/)

Follow their documentation to get an API key and endpoint URL.

## 🎮 Usage

### Quick Start

Run the application:

```bash
npm run dev
```

Or build and run:

```bash
npm run build
npm start
```

### Creating an Album

The app offers two modes:

#### 🤖 Full AI Mode (Recommended)
Let Claude generate everything for you:

1. Select "Create a new album"
2. Choose "Full AI Mode"
3. Provide:
   - Artist name
   - Genre (e.g., "progressive rock", "lo-fi hip hop")
   - Theme (e.g., "journey through space", "lost love")
   - Number of tracks (1-20)
4. Claude will generate:
   - Album title
   - Track titles
   - Individual song prompts
   - Lyrics for each track
5. SUNO will generate the music

#### ✏️ Custom Mode
Have more control over your album:

1. Select "Create a new album"
2. Choose "Custom Mode"
3. Provide your own:
   - Album title
   - Artist name
   - Genre
   - Theme
   - Track titles (optional - Claude can generate these)
4. Claude generates the detailed prompts
5. SUNO creates the music

### Example Workflow

```
🎵 SUNO ALBUM MAKER 🎵
   AI-Powered Album Creation with Claude

? What would you like to do? 🎼 Create a new album
? How would you like to create your album? 🤖 Full AI Mode

? Artist name: The Cosmic Wanderers
? Genre: progressive rock
? Album theme: an interstellar voyage of discovery
? Number of tracks: 5

📝 Generating album concept with Claude...

✨ Album Title: "Stellar Horizons"
✨ Track List:
   1. Launch Sequence
   2. Beyond the Asteroid Belt
   3. Neptune's Lullaby
   4. Quantum Dreams
   5. Coming Home

🤖 Generating track prompts with Claude...
...
```

## 📁 Output

Albums are saved to `./output/` as JSON files containing:

- Album metadata
- Track information
- Generated prompts
- SUNO track IDs and URLs
- Audio URLs for download

Example output structure:

```json
{
  "config": {
    "albumTitle": "Stellar Horizons",
    "artistName": "The Cosmic Wanderers",
    "genre": "progressive rock",
    "theme": "an interstellar voyage of discovery",
    "numberOfTracks": 5
  },
  "tracks": [
    {
      "id": "suno-track-id",
      "title": "Launch Sequence",
      "audio_url": "https://...",
      "trackNumber": 1,
      "generatedPrompt": {
        "title": "Launch Sequence",
        "description": "...",
        "lyrics": "...",
        "tags": "progressive rock, epic, orchestral",
        "mood": "triumphant and anticipatory"
      }
    }
  ],
  "createdAt": "2025-11-27T..."
}
```

## 🛠️ Development

### Project Structure

```
suno-album-maker/
├── src/
│   ├── index.ts           # Main entry point
│   ├── cli.ts             # Interactive CLI
│   ├── album-maker.ts     # Album creation orchestrator
│   ├── claude-prompter.ts # Claude AI integration
│   ├── suno-client.ts     # SUNO API client
│   ├── config.ts          # Configuration management
│   └── types.ts           # TypeScript type definitions
├── output/                # Generated albums (created automatically)
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

### Building

```bash
npm run build
```

### Running in Development

```bash
npm run dev
```

## 🎯 Features Roadmap

- [ ] Download audio files automatically
- [ ] Support for instrumental-only albums
- [ ] Album art generation using AI
- [ ] Export to Spotify/Apple Music format
- [ ] Batch album generation
- [ ] Web UI interface
- [ ] Progress saving and resume

## ⚠️ Limitations

- SUNO API rate limits apply (varies by provider)
- Claude API costs apply per prompt generation
- Generated music quality depends on SUNO's AI model
- Cookie-based authentication may expire and need refresh

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues.

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- [Anthropic Claude](https://www.anthropic.com/) for AI prompt generation
- [SUNO AI](https://suno.ai/) for music generation
- [gcui-art/suno-api](https://github.com/gcui-art/suno-api) for the open-source API wrapper

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check existing documentation
- Review SUNO and Claude API docs

---

**Created with ❤️ using Claude and SUNO AI**
