'use client';

import { useState, useEffect } from 'react';
import styles from './page.module.css';

export default function Home() {
  const [newsData, setNewsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [viewMode, setViewMode] = useState('columns'); // 'columns' or 'tabs'
  const [activeTab, setActiveTab] = useState(0);

  const fetchNews = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/news');
      
      if (!response.ok) {
        throw new Error('Failed to fetch news');
      }
      
      const data = await response.json();
      console.log('Received news data:', data);
      console.log('Number of sources:', data.sources?.length || 0);
      if (data.sources) {
        data.sources.forEach((source, idx) => {
          console.log(`Source ${idx + 1}: ${source.source}, Items: ${source.items?.length || 0}, Success: ${source.success}`);
        });
      }
      setNewsData(data);
      setLastUpdated(new Date().toISOString());
      setError(null);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching news:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Fetch news on mount
    fetchNews();
    
    // Auto-refresh every 5 minutes
    const interval = setInterval(fetchNews, 5 * 60 * 1000);
    
    return () => clearInterval(interval);
  }, []);

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const stripHtml = (html) => {
    if (!html) return '';
    return html.replace(/<[^>]*>/g, '').trim();
  };

  if (loading && !newsData) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Loading news...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <h2>Error</h2>
          <p>{error}</p>
          <button onClick={fetchNews} className={styles.refreshButton}>
            Retry
          </button>
        </div>
      </div>
    );
  }

  const sources = newsData?.sources || [];

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <h1 className={styles.title}>News Feed</h1>
        <div className={styles.meta}>
          <span>Last updated: {formatDate(lastUpdated)}</span>
          <span className={styles.sourceCount}>
            {sources.length} source{sources.length !== 1 ? 's' : ''} loaded
          </span>
          <button onClick={fetchNews} className={styles.refreshButton}>
            Refresh Now
          </button>
        </div>
      </header>

      <main className={styles.main}>
        {sources.length > 0 ? (
          <>
            {/* View Mode Toggle */}
            <div className={styles.viewToggle}>
              <button
                onClick={() => setViewMode('columns')}
                className={`${styles.viewButton} ${viewMode === 'columns' ? styles.active : ''}`}
              >
                📊 Columns
              </button>
              <button
                onClick={() => setViewMode('tabs')}
                className={`${styles.viewButton} ${viewMode === 'tabs' ? styles.active : ''}`}
              >
                📑 Tabs
              </button>
            </div>

            {viewMode === 'columns' ? (
              /* Two Column Layout */
              <div className={styles.sourcesContainer}>
                {sources.map((source, sourceIndex) => (
                  <section key={sourceIndex} className={styles.newsSource}>
                    <div className={styles.sourceHeader}>
                      <h2 className={styles.sourceTitle}>{source.source}</h2>
                      {source.description && (
                        <p className={styles.sourceDescription}>{source.description}</p>
                      )}
                      {!source.success && source.error && (
                        <p className={styles.sourceError}>
                          ⚠️ Failed to load: {source.error}
                        </p>
                      )}
                    </div>
                    
                    {source.items && source.items.length > 0 ? (
                      <div className={styles.newsList}>
                        {source.items.map((item, itemIndex) => (
                          <article key={itemIndex} className={styles.newsItem}>
                            <h3 className={styles.newsTitle}>{item.title}</h3>
                            {item.pubDate && (
                              <time className={styles.newsDate}>
                                {formatDate(item.pubDate)}
                              </time>
                            )}
                            {item.author && (
                              <p className={styles.newsAuthor}>By {item.author}</p>
                            )}
                            {item.description && (
                              <div className={styles.newsDescription}>
                                {stripHtml(item.description)}
                              </div>
                            )}
                            {item.link && (
                              <a 
                                href={item.link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className={styles.newsLink}
                              >
                                Read more →
                              </a>
                            )}
                            {itemIndex < source.items.length - 1 && (
                              <hr className={styles.divider} />
                            )}
                          </article>
                        ))}
                      </div>
                    ) : source.success ? (
                      <div className={styles.empty}>No news items available from this source</div>
                    ) : (
                      <div className={styles.empty}>
                        Failed to load news from this source
                        {source.error && `: ${source.error}`}
                      </div>
                    )}
                  </section>
                ))}
              </div>
            ) : (
              /* Tab Layout */
              <div className={styles.tabsContainer}>
                <div className={styles.tabButtons}>
                  {sources.map((source, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveTab(index)}
                      className={`${styles.tabButton} ${activeTab === index ? styles.tabActive : ''}`}
                    >
                      {source.source}
                      {!source.success && <span className={styles.errorBadge}>⚠️</span>}
                    </button>
                  ))}
                </div>
                <div className={styles.tabContent}>
                  {sources[activeTab] && (
                    <section className={styles.newsSource}>
                      <div className={styles.sourceHeader}>
                        <h2 className={styles.sourceTitle}>{sources[activeTab].source}</h2>
                        {sources[activeTab].description && (
                          <p className={styles.sourceDescription}>{sources[activeTab].description}</p>
                        )}
                        {!sources[activeTab].success && sources[activeTab].error && (
                          <p className={styles.sourceError}>
                            ⚠️ Failed to load: {sources[activeTab].error}
                          </p>
                        )}
                      </div>
                      
                      {sources[activeTab].items && sources[activeTab].items.length > 0 ? (
                        <div className={styles.newsList}>
                          {sources[activeTab].items.map((item, itemIndex) => (
                            <article key={itemIndex} className={styles.newsItem}>
                              <h3 className={styles.newsTitle}>{item.title}</h3>
                              {item.pubDate && (
                                <time className={styles.newsDate}>
                                  {formatDate(item.pubDate)}
                                </time>
                              )}
                              {item.author && (
                                <p className={styles.newsAuthor}>By {item.author}</p>
                              )}
                              {item.description && (
                                <div className={styles.newsDescription}>
                                  {stripHtml(item.description)}
                                </div>
                              )}
                              {item.link && (
                                <a 
                                  href={item.link} 
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className={styles.newsLink}
                                >
                                  Read more →
                                </a>
                              )}
                              {itemIndex < sources[activeTab].items.length - 1 && (
                                <hr className={styles.divider} />
                              )}
                            </article>
                          ))}
                        </div>
                      ) : sources[activeTab].success ? (
                        <div className={styles.empty}>No news items available from this source</div>
                      ) : (
                        <div className={styles.empty}>
                          Failed to load news from this source
                          {sources[activeTab].error && `: ${sources[activeTab].error}`}
                        </div>
                      )}
                    </section>
                  )}
                </div>
              </div>
            )}
          </>
        ) : (
          <div className={styles.empty}>No news sources configured</div>
        )}
      </main>

      <footer className={styles.footer}>
        <p>Auto-refreshing every 5 minutes</p>
      </footer>
    </div>
  );
}
