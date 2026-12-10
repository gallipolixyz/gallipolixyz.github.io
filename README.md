# Gallipoli Website

The official website for the Gallipoli cybersecurity community. Browse articles, events and learning programs at [gallipoli.xyz](https://gallipoli.xyz/). Join the community on [Telegram](https://t.me/gallipolixyz) or watch sessions on [YouTube](https://www.youtube.com/@gallipolixyz).

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production and validate the generated routes
npm run build
npm run check:build

# Preview production build
npm run preview
```

## Deployment

The website is automatically deployed to GitHub Pages when changes are pushed to the main branch.

Enable **Enforce HTTPS** in the repository’s GitHub Pages settings to redirect HTTP traffic. The build includes the custom domain, static HTML for each content route, a sitemap, and the 404 page.

Add blog metadata to `src/data/blogs.ts` and write the article in `public/blogs/<slug>.md`. Articles default to Turkish. Set `language: 'en'` for English articles.

Add confirmed event details in `src/data/events.ts` when publishing announcements. Use local Türkiye time for the advertised date and time. Set the official recording URL after the broadcast. The site links to LinkedIn for additional announcements.

### Search and sharing

Published routes use HTTPS and a trailing slash. The build emits readable HTML for the blog, events and their detail pages before JavaScript runs. It also writes page metadata, structured data, both XML sitemaps, and the blog RSS feed. The English and Turkish community profiles link to each other as language alternatives.

- Primary sitemap at [sitemap.xml](https://gallipoli.xyz/sitemap.xml)
- Recording sitemap at [video-sitemap.xml](https://gallipoli.xyz/video-sitemap.xml)
- Blog RSS feed at [feed.xml](https://gallipoli.xyz/feed.xml)

When adding a recording, add its verified YouTube upload timestamp, thumbnail URL and duration in `src/data/videoMetadata.ts`. Use the video's publication date instead of the event date. Recordings without verified metadata are still playable on the event page.

After deploying, confirm canonical URLs return HTTP 200 on the custom domain and submit both sitemaps in the site's verified Search Console property.

### Manual Deployment

To deploy manually:

```bash
npm run deploy
```

This will build the site and push it to the `gh-pages` branch.

## License

MIT License

Copyright (c) 2025 Gallipoli Community 

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
