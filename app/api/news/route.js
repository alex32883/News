import Parser from 'rss-parser';
import fs from 'fs';
import path from 'path';

const parser = new Parser();

async function fetchFeed(url, name) {
  try {
    const feed = await parser.parseURL(url);
    return {
      source: name || feed.title || 'Unknown Source',
      url: url,
      title: feed.title || name || 'News Feed',
      description: feed.description || '',
      items: feed.items.map(item => ({
        title: item.title || 'No title',
        description: item.contentSnippet || item.content || item.description || '',
        link: item.link || '',
        pubDate: item.pubDate || item.isoDate || '',
        author: item.creator || item.author || ''
      })),
      success: true
    };
  } catch (error) {
    console.error(`Error fetching feed from ${url}:`, error);
    return {
      source: name || 'Unknown Source',
      url: url,
      title: name || 'News Feed',
      description: '',
      items: [],
      success: false,
      error: error.message
    };
  }
}

export async function GET() {
  try {
    let newsSources = [];
    
    // Try to read from config file
    try {
      const configPath = path.join(process.cwd(), 'config.json');
      const configData = fs.readFileSync(configPath, 'utf8');
      const config = JSON.parse(configData);
      
      // Support both old format (single URL) and new format (array of sources)
      if (config.newsSources && Array.isArray(config.newsSources)) {
        newsSources = config.newsSources;
      } else if (config.newsProviderUrl) {
        // Legacy support: single URL
        newsSources = [{ name: 'News Feed', url: config.newsProviderUrl }];
      }
    } catch (configError) {
      console.warn('Could not read config.json:', configError.message);
    }
    
    // Fallback to environment variable if config file doesn't work
    if (newsSources.length === 0 && process.env.NEWS_PROVIDER_URL) {
      newsSources = [{ name: 'News Feed', url: process.env.NEWS_PROVIDER_URL }];
    }
    
    if (newsSources.length === 0) {
      return Response.json(
        { error: 'No news sources configured' },
        { status: 500 }
      );
    }

    // Fetch all feeds in parallel
    console.log(`Fetching ${newsSources.length} news sources:`, newsSources.map(s => s.name || s.url));
    const feedPromises = newsSources.map(source => 
      fetchFeed(source.url, source.name)
    );
    
    const feeds = await Promise.all(feedPromises);
    console.log(`Fetched ${feeds.length} feeds. Success: ${feeds.filter(f => f.success).length}, Failed: ${feeds.filter(f => !f.success).length}`);

    return Response.json({
      sources: feeds,
      lastUpdated: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error fetching news:', error);
    return Response.json(
      { error: 'Failed to fetch news', details: error.message },
      { status: 500 }
    );
  }
}
