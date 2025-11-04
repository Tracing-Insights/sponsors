# sponsors

## 🏆 Sponsors Leaderboard

<!-- leaderboard:start -->
# 🏆 Sponsors Leaderboard

_Last updated: 2025-11-04T18:23:46.504Z_

**Total contributions: $100.00 USD**

**Active sponsors: 0** | **Past sponsors: 4**

## 🌟 All-Time Top Contributors

| Rank | Sponsor | Lifetime Total | Status |
|------|---------|----------------|--------|
| 1 | [MTD24](https://github.com/MTD24) | $100.00 | ⏸️ Past |
| 2 | [Matt Dallyn](https://www.patreon.com/user?u=41748813) | $0.00 | ⏸️ Past |
| 3 | [Lights Out](https://www.patreon.com/LightsOutF1Bets) | $0.00 | ⏸️ Past |
| 4 | [SportingLife 63.5](https://www.patreon.com/user?u=145497012) | $0.00 | ⏸️ Past |

## 📊 This Year

| Rank | Sponsor | YTD Total |
|------|---------|----------|
| 1 | [MTD24](https://github.com/MTD24) | $100.00 |
| 2 | [Matt Dallyn](https://www.patreon.com/user?u=41748813) | $0.00 |
| 3 | [Lights Out](https://www.patreon.com/LightsOutF1Bets) | $0.00 |
| 4 | [SportingLife 63.5](https://www.patreon.com/user?u=145497012) | $0.00 |

---

_Leaderboard data is updated hourly. Anonymous sponsors are displayed with stable aliases._

<!-- leaderboard:end -->

## 📖 Usage

### CDN Access

Access the latest leaderboard data via jsDelivr CDN:

```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.svg
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.png
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.webp
```

**Cache busting**: Add `?v=<git-sha>` query parameter for fresh data:
```
https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json?v=abc1234
```

📚 **See [CDN.md](./CDN.md) for complete CDN usage guide with examples.**

### Embedding in README

The leaderboard is automatically embedded in this README between the `<!-- leaderboard:start -->` and `<!-- leaderboard:end -->` markers.

To manually embed in other Markdown files:

```markdown
![Sponsors Leaderboard](https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.svg)
```

### Website Integration

#### Basic HTML Embed

```html
<div id="sponsors-leaderboard"></div>

<script>
  fetch('https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json')
    .then(res => res.json())
    .then(data => {
      const container = document.getElementById('sponsors-leaderboard');
      const leaderboard = data.leaderboards.overall;
      
      let html = '<h2>🏆 Top Sponsors</h2><table><thead><tr><th>Rank</th><th>Sponsor</th><th>Total</th><th>Status</th></tr></thead><tbody>';
      
      leaderboard.slice(0, 10).forEach(sponsor => {
        const name = sponsor.isAnonymous 
          ? `🎭 ${sponsor.anonAlias}` 
          : sponsor.profileUrl 
            ? `<a href="${sponsor.profileUrl}" target="_blank" rel="noopener noreferrer">${sponsor.displayName}</a>`
            : sponsor.displayName;
        const status = sponsor.isActive ? '✅' : '⏸️';
        html += `<tr><td>${sponsor.rank}</td><td>${name}</td><td>$${sponsor.lifetimeTotalUsd.toFixed(2)}</td><td>${status}</td></tr>`;
      });
      
      html += '</tbody></table>';
      container.innerHTML = html;
    })
    .catch(err => console.error('Failed to load leaderboard:', err));
</script>

<style>
  #sponsors-leaderboard table {
    width: 100%;
    border-collapse: collapse;
    margin: 20px 0;
  }
  #sponsors-leaderboard th,
  #sponsors-leaderboard td {
    padding: 12px;
    text-align: left;
    border-bottom: 1px solid #ddd;
  }
  #sponsors-leaderboard th {
    background-color: #f5f5f5;
    font-weight: bold;
  }
  #sponsors-leaderboard tr:hover {
    background-color: #f9f9f9;
  }
</style>
```

#### React/Vue Component

```javascript
// React Example
import { useEffect, useState } from 'react';

function SponsorsLeaderboard() {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    fetch('https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.json')
      .then(res => res.json())
      .then(setData)
      .catch(console.error);
  }, []);
  
  if (!data) return <div>Loading...</div>;
  
  return (
    <div>
      <h2>🏆 Top Sponsors</h2>
      <p>Total: ${data.totals.overallUsd.toFixed(2)}</p>
      <table>
        <thead>
          <tr>
            <th>Rank</th>
            <th>Sponsor</th>
            <th>Total</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {data.leaderboards.overall.slice(0, 10).map(sponsor => (
            <tr key={sponsor.id}>
              <td>{sponsor.rank}</td>
              <td>
                {sponsor.isAnonymous ? (
                  `🎭 ${sponsor.anonAlias}`
                ) : sponsor.profileUrl ? (
                  <a href={sponsor.profileUrl} target="_blank" rel="noopener noreferrer">
                    {sponsor.displayName}
                  </a>
                ) : (
                  sponsor.displayName
                )}
              </td>
              <td>${sponsor.lifetimeTotalUsd.toFixed(2)}</td>
              <td>{sponsor.isActive ? '✅' : '⏸️'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

#### SVG Image Embed

Simply embed the SVG image with automatic dark/light mode support:

```html
<img src="https://cdn.jsdelivr.net/gh/tracinginsights/sponsors@latest/leaderboard.svg" alt="Sponsors Leaderboard" />
```

## 🔧 Configuration

Leaderboard settings can be configured in `sponsorkit.config.ts`:

```typescript
export const leaderboardConfig = {
  topN: 50,                    // Number of top sponsors to include
  periods: [                   // Leaderboard periods to generate
    'overall', 
    'ytd', 
    'rolling12', 
    'monthCurrent'
  ],
  currency: 'USD',            // Base currency for normalization
  anonSalt: '...',            // Salt for anonymous sponsor aliases
}
```

## 🔐 Privacy & Anonymous Sponsors

- Anonymous sponsors are assigned stable aliases (anon1, anon2, etc.) based on a cryptographic hash
- Each anonymous sponsor maintains their unique identity across updates
- Avatar URLs and profile links are omitted for anonymous sponsors
- The salt can be configured via `LEADERBOARD_ANON_SALT` environment variable

## 📊 Data Schema

The `leaderboard.json` file follows this schema:

```typescript
{
  version: 1,
  generatedAt: string,        // ISO 8601 timestamp
  gitSha: string,             // Short git commit SHA
  leaderboards: {
    overall: Sponsor[],       // Lifetime leaderboard
    ytd: Sponsor[],          // Year-to-date
    rolling12: Sponsor[],    // Last 12 months
    monthCurrent: Sponsor[]  // Current month
  },
  totals: {
    overallUsd: number,      // Total USD contributed
    activeCount: number,     // Number of active sponsors
    pastCount: number        // Number of past sponsors
  }
}

interface Sponsor {
  rank: number,
  id: string,
  displayName: string,
  isAnonymous: boolean,
  anonAlias: string | null,
  avatarUrl: string | null,
  profileUrl: string | null,
  tiers: string[],
  lifetimeTotalUsd: number,
  currencyTotals: { [currency: string]: number },
  contributionsCount: number,
  firstContributionAt: string,
  lastContributionAt: string,
  isActive: boolean,
  periodTotal?: number       // Only present in period leaderboards
}
```

## 🚀 Development

### Generate Leaderboard Locally

```bash
# Install dependencies
pnpm install

# Generate sponsors data
pnpm build

# Generate leaderboard
pnpm leaderboard
```

### Environment Variables

- `LEADERBOARD_ANON_SALT` - Salt for anonymous sponsor hashing (default: random)
- `LEADERBOARD_TOP_N` - Number of top sponsors to include (default: 50)
- `SPONSORKIT_GITHUB_TOKEN` - GitHub API token for fetching sponsors
- `SPONSORKIT_PATREON_TOKEN` - Patreon API token for fetching sponsors
- `SPONSORKIT_GITHUB_LOGIN` - GitHub username to fetch sponsors for

### Testing

Run the unit tests to verify leaderboard generation logic:

```bash
pnpm test
```

### Live Example

See `embed-example.html` for a complete working example of embedding the leaderboard in a website with both JSON rendering and SVG image methods.

## 📝 License

MIT
