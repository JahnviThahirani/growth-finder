# Growth Opportunity Finder

AI-powered strategic analysis tool. Paste any URL — homepage, product page, or landing page — and get actionable growth insights, competitor analysis, UX suggestions, SEO gaps, and pricing strategy.

Built by **Jahnvi Thahirani** · Powered by Claude AI

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your Anthropic API key

Create a `.env.local` file in the project root:

```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Get a key at [console.anthropic.com](https://console.anthropic.com/).

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy to Vercel

1. Push this repo to GitHub
2. Go to [vercel.com/new](https://vercel.com/new) and import the repo
3. Add `ANTHROPIC_API_KEY` as an environment variable in Vercel's project settings
4. Deploy

## How it works

1. User pastes a URL (and optionally a competitor URL)
2. The Next.js API route (`/api/analyze`) fetches the page content server-side
3. Page content + user inputs are sent to Claude (Sonnet 4) for analysis
4. Claude returns structured JSON with growth opportunities, competitor comparison, UX suggestions, SEO gaps, and pricing strategy
5. Results are displayed in a tabbed interface

## Tech stack

- **Next.js 15** (App Router)
- **Tailwind CSS v4**
- **Claude API** (Sonnet 4)
- **TypeScript**
