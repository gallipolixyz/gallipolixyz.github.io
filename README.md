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

Add blog metadata to `src/data/blogs.ts` and write the article in `public/blogs/<slug>.md`. Articles default to Turkish. Set `language: 'en'` for English articles. Use `publishedAt` for the confirmed publication timestamp in ISO 8601 format. Historical dates come from the first deployment that contains both the listed article and its Markdown file.

Add confirmed event details in `src/data/events.ts` when publishing announcements. Use local Türkiye time for the advertised date and time. Set the official recording URL after the broadcast. The site links to LinkedIn for additional announcements.

### Search and feed discovery

The build generates complete HTML for public routes, JSON-LD, both XML sitemaps, `robots.txt`, a short `llms.txt` directory and the blog RSS feed at `/feed.xml`. Update the Turkish beginner guide in `src/data/beginnerGuide.ts`. Keep its reading order tied to the published articles. The guide and its article links are included in both browser navigation and built HTML.

The wildcard in `robots.txt` keeps the public site crawlable. OpenAI and Anthropic document separate crawlers for search and model training. Check their current rules before changing crawler access. [OpenAI crawlers](https://developers.openai.com/api/docs/bots) · [Anthropic crawlers](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler)

For recordings, add the verified YouTube upload timestamp, thumbnail URL and duration in `src/data/videoMetadata.ts`. Recordings without these fields still play on the event page.

After deployment, verify the production sitemap, RSS feed and a sample article without JavaScript. Submit the production sitemaps through the verified Google Search Console and Bing Webmaster Tools properties.

### YouTube views

The Pages workflow refreshes the About page's Total Views figure daily and on deployments. It uses the official YouTube Data API when the optional `YOUTUBE_API_KEY` repository secret is available. The public YouTube channel About page supplies the count otherwise. If neither source is available, the build keeps the last published valid snapshot.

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

### Site application forms

The site can submit career applications and guest speaker proposals to the Cloudflare Worker in `workers/applications/`. The Worker accepts submissions from `https://gallipoli.xyz` and sends them to `contact@gallipoli.xyz`. It validates the fields, limits the body size and rate, and sends optional PDFs up to 2 MB as email attachments.

1. In Cloudflare Email Service, onboard a sending domain and verify `contact@gallipoli.xyz` as a destination. Use a sending domain approved for Gallipoli. Leave the existing inbound mail DNS records in place.
2. Deploy the Worker with `wrangler deploy --config workers/applications/wrangler.toml`. The configuration sets `APPLICATION_SENDER` to `basvuru@forms.gallipoli.xyz` and restricts delivery to `contact@gallipoli.xyz`.
3. Confirm that a test submission reaches the destination inbox, then set the GitHub Actions repository variable `VITE_APPLICATION_ENDPOINT` to the Worker’s HTTPS URL ending in `/applications`. Run the site deployment workflow to enable the forms. Builds with an unset variable use the existing contact options.

Run `node --test workers/applications/index.test.mjs` to check the Worker locally with a mock mail binding.

### Application tracking

The legacy `/applications` Worker endpoint continues to deliver applications by email. For tracking, provision a dedicated Cloudflare D1 database, apply `workers/applications/migrations/0001_application_tracking.sql`, bind it as `APPLICATIONS_DB`, and route `gallipoli.xyz/api/applications*` to the Worker. Set the Google OAuth web client's redirect URI to `https://gallipoli.xyz/api/applications/auth/callback`. Set `GOOGLE_CLIENT_ID` and store `GOOGLE_CLIENT_SECRET` as a Worker secret.

An applicant links a request with its application number while signed in with the Gmail or Google Workspace address they used to apply. Set `APPLICATION_REVIEWER_SUBS` to the comma-separated Google subject identifiers of explicitly authorized reviewers. Reviewers sign in at `/api/applications/account` and open the review page from there.

Test a PDF submission, claim it from its owner's Google account, and confirm a second account cannot claim or list it. After verification, set `VITE_APPLICATION_ENDPOINT` to `https://gallipoli.xyz/api/applications` and redeploy GitHub Pages. Email-only applications submitted before this change have no tracking record. The database holds application details and status. PDFs are delivered by email.
