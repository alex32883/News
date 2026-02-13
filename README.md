# News Web Application

A modern web application that displays news in a clean, text-only format with automatic updates. Built with Next.js and optimized for Vercel deployment.

## Features

- 📰 Fetches news from multiple configurable RSS feed URLs
- 📑 Displays each news source in separate vertical sections
- 🔄 Auto-refreshes every 5 minutes
- 📱 Responsive design for all devices
- 🎨 Clean, text-only formatting (no images)
- ⚡ Fast and lightweight
- 🛡️ Graceful error handling for individual sources

## Configuration

Edit `config.json` to set your news provider URLs. You can configure multiple sources:

```json
{
  "newsSources": [
    {
      "name": "BBC News",
      "url": "https://feeds.bbci.co.uk/news/rss.xml"
    },
    {
      "name": "RT News",
      "url": "https://rt.com/rss"
    },
    {
      "name": "KP Perm",
      "url": "http://kp.ru/rss/newskpperm.xml"
    }
  ]
}
```

Each source can have:
- `name`: Display name for the news source (optional, will use feed title if not provided)
- `url`: RSS feed URL

**Legacy support**: The old single URL format still works:
```json
{
  "newsProviderUrl": "https://feeds.bbci.co.uk/news/rss.xml"
}
```

You can use any RSS feed URL. Some popular options:
- BBC News: `https://feeds.bbci.co.uk/news/rss.xml`
- Reuters: `https://www.reuters.com/rssFeed/worldNews`
- CNN: `http://rss.cnn.com/rss/edition.rss`
- RT News: `https://rt.com/rss`

## Local Development

1. Install dependencies:
```bash
npm install
```

2. Update `config.json` with your news provider URLs (supports multiple sources)

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Deployment to Vercel

1. Push your code to GitHub, GitLab, or Bitbucket

2. Import your repository in [Vercel](https://vercel.com)

3. Vercel will automatically detect Next.js and deploy

Alternatively, use the Vercel CLI:
```bash
npm i -g vercel
vercel
```

## Project Structure

```
.
├── app/
│   ├── api/
│   │   └── news/
│   │       └── route.js      # API endpoint for fetching news
│   ├── layout.js             # Root layout
│   ├── page.js               # Main page component
│   └── page.module.css       # Styles
├── config.json               # News provider URL configuration
├── next.config.js            # Next.js configuration
├── package.json              # Dependencies
└── vercel.json               # Vercel deployment config
```

## How It Works

1. The frontend calls `/api/news` to fetch news
2. The API route reads all news source URLs from `config.json`
3. It fetches and parses all RSS feeds in parallel
4. News items from each source are formatted and returned as JSON
5. The frontend displays each news source in a separate vertical section
6. The page auto-refreshes every 5 minutes
7. If a source fails to load, it shows an error message but other sources still display

## Customization

- **Refresh interval**: Edit the interval in `app/page.js` (currently 5 minutes)
- **Styling**: Modify `app/page.module.css`
- **News sources**: Add or remove sources in `config.json` - each source appears in its own section
- **Source names**: Customize the display name for each source in the config file
