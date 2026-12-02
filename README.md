# Secret Santa Generator

Static site, no build step, no backend.

```
index.html          page structure (semantic HTML)
css/variables.css   design tokens (colors, fonts, spacing)
css/base.css        reset and global styles
css/layout.css      header, nav, page grid, side ads, footer
css/components.css  UI components
css/events.css      December events page styles
css/articles.css    articles list, article pages
css/media.css       music and movies pages
css/quiz.css        trivia quiz
js/nav.js           mobile hamburger menu
js/ads-config.js    your Adsterra keys (edit this)
js/ads.js           loads the banners lazily in iframes
js/media.js         lazy YouTube player for media cards
js/quiz-data.js     quiz questions
js/quiz.js          quiz logic
css/articles.css    articles index and article pages
css/media.css       music and movies pages
css/quiz.css        trivia quiz
js/countdown.js     Christmas and New Year countdown
js/events.js        event filters and up-next highlight
Pages: index, countdown, events, articles (+30 in articles/), music, movies, quiz, about, privacy, contact, robots.txt, sitemap.xml
js/utils.js         shared helpers
js/codec.js         result <-> URL token
js/draw.js          drawing algorithm
js/snow.js          snow animation
js/app.js           UI logic and routing
```

Deploy: drag the folder into Cloudflare Pages or Netlify Drop.
Local: open index.html, or run `npx serve`.
Ads: replace each `<aside class="ad-slot">` element (2 side, 1 wide per page) with your ad code. Replace YOUR-DOMAIN.com in sitemap.xml/robots.txt and hello@your-domain.com in contact.html.

## Embedding YouTube videos
Cards on music.html and movies.html link to a YouTube search by default.
To embed a video, open the card in the HTML and fill `data-video-id=""` with the ID from the
video URL (youtube.com/watch?v=THIS_PART). The player loads only after the visitor presses play.

## Ads (Adsterra)
All ad settings live in `js/ads-config.js`. Slots: `side-left` and `side-right` (160x600, wide screens only)
and `wide` (728x90 on desktop, 320x50 on phones). Paste your Adsterra `key` into each slot.
Slots without a key stay hidden. Put the line Adsterra gives you into `ads.txt`.
