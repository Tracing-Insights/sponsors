# CDN Access Guide

## Overview

The sponsors leaderboard data and images are automatically published to jsDelivr CDN after each GitHub Actions workflow run. This provides fast, globally-distributed access to the latest sponsor data.

## Base URL

```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/
```

Replace `tracinginsights/sponsors` with your actual `<owner>/<repo>` combination.

## Available Files

### JSON Data

```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json
```

Full leaderboard data with all periods (overall, YTD, rolling 12 months, current month).

**Response format:**
```json
{
  "version": 1,
  "generatedAt": "2025-11-04T18:19:22.187Z",
  "gitSha": "7053e26",
  "leaderboards": {
    "overall": [...],
    "ytd": [...],
    "rolling12": [...],
    "monthCurrent": [...]
  },
  "totals": {
    "overallUsd": 100,
    "activeCount": 0,
    "pastCount": 4
  }
}
```

### Images

#### SVG (Recommended)
```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.svg
```

- Scalable vector graphics
- Automatic dark/light mode support
- Best for web embedding

#### PNG
```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.png
```

- Raster image format
- Good for platforms that don't support SVG

#### WebP
```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.webp
```

- Modern image format with better compression
- Smaller file size than PNG

#### OG Image (Social Media)
```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard-og.png
```

- Optimized for Open Graph (1200x630)
- Perfect for social media previews

### Markdown
```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.md
```

Pre-formatted markdown table of the leaderboard.

## Cache Busting

jsDelivr caches content aggressively. To ensure you're getting the latest data:

### Method 1: Query Parameter (Recommended)

Add a version query parameter using the git commit SHA:

```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json?v=7053e26
```

The `gitSha` field in the JSON response tells you the current version.

### Method 2: Specific Commit

Instead of `@latest`, use a specific commit SHA:

```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@<commit-sha>/leaderboard.json
```

### Method 3: Purge Cache

jsDelivr provides a purge API:

```bash
curl -X POST https://purge.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json
```

## Usage Examples

### JavaScript Fetch

```javascript
async function getLeaderboard() {
  const response = await fetch(
    'https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json'
  );
  const data = await response.json();
  return data;
}

// With cache busting
async function getLeaderboardFresh() {
  const timestamp = Date.now();
  const response = await fetch(
    `https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json?v=${timestamp}`
  );
  const data = await response.json();
  return data;
}
```

### HTML Image Embed

```html
<!-- SVG -->
<img 
  src="https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.svg" 
  alt="Sponsors Leaderboard"
  loading="lazy"
/>

<!-- PNG -->
<img 
  src="https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.png" 
  alt="Sponsors Leaderboard"
  loading="lazy"
/>
```

### Markdown Image

```markdown
![Sponsors Leaderboard](https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.svg)
```

### React Component

```jsx
import { useEffect, useState } from 'react';

function SponsorsLeaderboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json')
      .then(res => res.json())
      .then(data => {
        setData(data);
        setLoading(false);
      })
      .catch(err => {
        console.error('Failed to load leaderboard:', err);
        setLoading(false);
      });
  }, []);
  
  if (loading) return <div>Loading...</div>;
  if (!data) return <div>Failed to load leaderboard</div>;
  
  return (
    <div>
      <h2>🏆 Top Sponsors</h2>
      <p>Total: ${data.totals.overallUsd.toFixed(2)}</p>
      <ul>
        {data.leaderboards.overall.slice(0, 10).map(sponsor => (
          <li key={sponsor.id}>
            {sponsor.rank}. {sponsor.displayName} - ${sponsor.lifetimeTotalUsd.toFixed(2)}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### Vue Component

```vue
<template>
  <div>
    <h2>🏆 Top Sponsors</h2>
    <p v-if="loading">Loading...</p>
    <div v-else-if="data">
      <p>Total: ${{ data.totals.overallUsd.toFixed(2) }}</p>
      <ul>
        <li v-for="sponsor in data.leaderboards.overall.slice(0, 10)" :key="sponsor.id">
          {{ sponsor.rank }}. {{ sponsor.displayName }} - ${{ sponsor.lifetimeTotalUsd.toFixed(2) }}
        </li>
      </ul>
    </div>
    <p v-else>Failed to load leaderboard</p>
  </div>
</template>

<script>
export default {
  data() {
    return {
      data: null,
      loading: true
    }
  },
  mounted() {
    fetch('https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json')
      .then(res => res.json())
      .then(data => {
        this.data = data;
        this.loading = false;
      })
      .catch(err => {
        console.error('Failed to load leaderboard:', err);
        this.loading = false;
      });
  }
}
</script>
```

## CORS

jsDelivr supports CORS, so you can fetch the data from any domain without issues.

## Rate Limits

jsDelivr has no rate limits for CDN access. However, be respectful and implement reasonable caching on your side.

## Update Frequency

The leaderboard is updated automatically:
- **Hourly** via cron schedule
- **On-demand** via workflow dispatch
- **On push** to main branch

Check the `generatedAt` timestamp in the JSON to see when the data was last updated.

## Support

For issues with CDN access, refer to:
- [jsDelivr Documentation](https://www.jsdelivr.com/documentation)
- [jsDelivr GitHub](https://github.com/jsdelivr/jsdelivr)

For issues with the leaderboard data itself, open an issue in this repository.
