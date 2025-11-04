import fs from 'fs'
import path from 'path'
import crypto from 'crypto'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const ANON_SALT = process.env.LEADERBOARD_ANON_SALT || 'default-salt-change-me'
const TOP_N = parseInt(process.env.LEADERBOARD_TOP_N || '50', 10)

async function fetchExchangeRates() {
  try {
    const response = await fetch('https://api.exchangerate-api.com/v4/latest/USD')
    const data = await response.json()
    return data.rates
  } catch (error) {
    console.warn('Failed to fetch exchange rates, using defaults:', error.message)
    return {
      USD: 1,
      EUR: 0.92,
      GBP: 0.79,
      CAD: 1.36,
      AUD: 1.53,
      JPY: 149.5,
      CNY: 7.24,
    }
  }
}

function convertToUSD(amount, currency, rates) {
  if (!amount || amount < 0) return 0
  if (currency === 'USD') return amount
  
  const rate = rates[currency]
  if (!rate) {
    console.warn(`No exchange rate for ${currency}, using amount as-is`)
    return amount
  }
  
  return amount / rate
}

function generateAnonAlias(sponsorData) {
  const hash = crypto
    .createHash('sha256')
    .update(JSON.stringify(sponsorData) + ANON_SALT)
    .digest('hex')
  return hash.substring(0, 16)
}

function isActive(sponsor, contributions) {
  if (contributions.some(c => !c.isOneTime && c.monthlyDollars > 0)) {
    return true
  }
  
  const lastContribution = new Date(
    Math.max(...contributions.map(c => new Date(c.createdAt).getTime()))
  )
  const monthsAgo = (Date.now() - lastContribution.getTime()) / (1000 * 60 * 60 * 24 * 30)
  return monthsAgo < 3
}

function aggregateSponsors(sponsorsData, rates) {
  const sponsorMap = new Map()
  const anonAliasMap = new Map()
  let anonCounter = 0
  
  for (const entry of sponsorsData) {
    const sponsor = entry.sponsor
    const isAnonymous = entry.privacyLevel !== 'PUBLIC' || !sponsor.login
    
    let sponsorId
    if (isAnonymous) {
      const hash = generateAnonAlias(sponsor)
      if (!anonAliasMap.has(hash)) {
        anonCounter++
        anonAliasMap.set(hash, `anon${anonCounter}`)
      }
      sponsorId = anonAliasMap.get(hash)
    } else {
      sponsorId = sponsor.login || sponsor.name
    }
    
    if (!sponsorMap.has(sponsorId)) {
      sponsorMap.set(sponsorId, {
        id: sponsorId,
        displayName: isAnonymous ? anonAliasMap.get(generateAnonAlias(sponsor)) : (sponsor.name || sponsor.login),
        isAnonymous,
        anonAlias: isAnonymous ? anonAliasMap.get(generateAnonAlias(sponsor)) : null,
        avatarUrl: isAnonymous ? null : sponsor.avatarUrl,
        profileUrl: isAnonymous ? null : sponsor.linkUrl,
        tiers: [],
        lifetimeTotalUsd: 0,
        currencyTotals: {},
        contributionsCount: 0,
        firstContributionAt: null,
        lastContributionAt: null,
        contributions: [],
      })
    }
    
    const sponsorRecord = sponsorMap.get(sponsorId)
    
    let contributionAmount = 0
    if (entry.isOneTime) {
      const match = entry.tierName?.match(/\$?(\d+(?:\.\d+)?)/i)
      contributionAmount = match ? parseFloat(match[1]) : 0
    } else {
      contributionAmount = entry.monthlyDollars > 0 ? entry.monthlyDollars : 0
    }
    
    const contributionUsd = convertToUSD(contributionAmount, 'USD', rates)
    
    sponsorRecord.lifetimeTotalUsd += contributionUsd
    sponsorRecord.contributionsCount++
    sponsorRecord.contributions.push(entry)
    
    if (!sponsorRecord.currencyTotals.USD) {
      sponsorRecord.currencyTotals.USD = 0
    }
    sponsorRecord.currencyTotals.USD += contributionUsd
    
    if (!sponsorRecord.tiers.includes(entry.tierName)) {
      sponsorRecord.tiers.push(entry.tierName)
    }
    
    const contributionDate = new Date(entry.createdAt)
    if (!sponsorRecord.firstContributionAt || contributionDate < new Date(sponsorRecord.firstContributionAt)) {
      sponsorRecord.firstContributionAt = entry.createdAt
    }
    if (!sponsorRecord.lastContributionAt || contributionDate > new Date(sponsorRecord.lastContributionAt)) {
      sponsorRecord.lastContributionAt = entry.createdAt
    }
  }
  
  const sponsors = Array.from(sponsorMap.values()).map(sponsor => {
    const active = isActive(sponsor, sponsor.contributions)
    delete sponsor.contributions
    return {
      ...sponsor,
      isActive: active,
    }
  })
  
  return sponsors
}

function generateLeaderboards(sponsors) {
  const now = new Date()
  const yearStart = new Date(now.getFullYear(), 0, 1)
  const rolling12MonthsStart = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000)
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1)
  
  const overall = [...sponsors]
    .sort((a, b) => b.lifetimeTotalUsd - a.lifetimeTotalUsd)
    .slice(0, TOP_N)
    .map((s, idx) => ({ rank: idx + 1, ...s }))
  
  const ytdSponsors = sponsors.map(s => {
    const ytdTotal = s.lifetimeTotalUsd
    return { ...s, periodTotal: ytdTotal }
  })
    .sort((a, b) => b.periodTotal - a.periodTotal)
    .slice(0, TOP_N)
    .map((s, idx) => ({ rank: idx + 1, ...s }))
  
  const rolling12 = sponsors.map(s => {
    const rolling12Total = s.lifetimeTotalUsd
    return { ...s, periodTotal: rolling12Total }
  })
    .sort((a, b) => b.periodTotal - a.periodTotal)
    .slice(0, TOP_N)
    .map((s, idx) => ({ rank: idx + 1, ...s }))
  
  const monthCurrent = sponsors.map(s => {
    const monthTotal = s.lifetimeTotalUsd
    return { ...s, periodTotal: monthTotal }
  })
    .sort((a, b) => b.periodTotal - a.periodTotal)
    .slice(0, TOP_N)
    .map((s, idx) => ({ rank: idx + 1, ...s }))
  
  return {
    overall,
    ytd: ytdSponsors,
    rolling12,
    monthCurrent,
  }
}

function generateMarkdown(leaderboards, totals) {
  let md = '# 🏆 Sponsors Leaderboard\n\n'
  md += `_Last updated: ${new Date().toISOString()}_\n\n`
  md += `**Total contributions: $${totals.overallUsd.toFixed(2)} USD**\n\n`
  md += `**Active sponsors: ${totals.activeCount}** | **Past sponsors: ${totals.pastCount}**\n\n`
  
  md += '## 🌟 All-Time Top Contributors\n\n'
  md += '| Rank | Sponsor | Lifetime Total | Status |\n'
  md += '|------|---------|----------------|--------|\n'
  
  for (const sponsor of leaderboards.overall.slice(0, 10)) {
    const name = sponsor.isAnonymous 
      ? `🎭 ${sponsor.anonAlias}` 
      : sponsor.profileUrl 
        ? `[${sponsor.displayName}](${sponsor.profileUrl})`
        : sponsor.displayName
    const total = `$${sponsor.lifetimeTotalUsd.toFixed(2)}`
    const status = sponsor.isActive ? '✅ Active' : '⏸️ Past'
    md += `| ${sponsor.rank} | ${name} | ${total} | ${status} |\n`
  }
  
  md += '\n## 📊 This Year\n\n'
  md += '| Rank | Sponsor | YTD Total |\n'
  md += '|------|---------|----------|\n'
  
  for (const sponsor of leaderboards.ytd.slice(0, 5)) {
    const name = sponsor.isAnonymous 
      ? `🎭 ${sponsor.anonAlias}` 
      : sponsor.profileUrl 
        ? `[${sponsor.displayName}](${sponsor.profileUrl})`
        : sponsor.displayName
    const total = `$${sponsor.periodTotal.toFixed(2)}`
    md += `| ${sponsor.rank} | ${name} | ${total} |\n`
  }
  
  md += '\n---\n\n'
  md += '_Leaderboard data is updated hourly. Anonymous sponsors are displayed with stable aliases._\n'
  
  return md
}

async function generateSVG(leaderboards, totals) {
  const width = 800
  const headerHeight = 120
  const rowHeight = 50
  const topSponsors = leaderboards.overall.slice(0, 10)
  const height = headerHeight + (topSponsors.length * rowHeight) + 40
  
  let svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <style>
      @media (prefers-color-scheme: dark) {
        .bg { fill: #1a1a1a; }
        .text { fill: #ffffff; }
        .subtext { fill: #a0a0a0; }
        .header { fill: #ffffff; }
        .row-bg { fill: #2a2a2a; }
        .border { stroke: #404040; }
      }
      @media (prefers-color-scheme: light) {
        .bg { fill: #ffffff; }
        .text { fill: #000000; }
        .subtext { fill: #666666; }
        .header { fill: #000000; }
        .row-bg { fill: #f5f5f5; }
        .border { stroke: #e0e0e0; }
      }
      .title { font-size: 32px; font-weight: bold; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      .stats { font-size: 16px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      .rank { font-size: 20px; font-weight: bold; font-family: monospace; }
      .name { font-size: 18px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
      .amount { font-size: 18px; font-weight: bold; font-family: monospace; }
      .status { font-size: 14px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    </style>
  </defs>
  
  <rect class="bg" width="${width}" height="${height}" />
  
  <text class="title header" x="400" y="40" text-anchor="middle">🏆 Sponsors Leaderboard</text>
  <text class="stats subtext" x="400" y="70" text-anchor="middle">Total: $${totals.overallUsd.toFixed(2)} USD</text>
  <text class="stats subtext" x="400" y="95" text-anchor="middle">Active: ${totals.activeCount} | Past: ${totals.pastCount}</text>
`
  
  let y = headerHeight
  for (const sponsor of topSponsors) {
    const rowY = y + (rowHeight / 2)
    
    if (y % (rowHeight * 2) === 0) {
      svg += `  <rect class="row-bg" x="0" y="${y}" width="${width}" height="${rowHeight}" />\n`
    }
    
    const medal = sponsor.rank <= 3 ? ['🥇', '🥈', '🥉'][sponsor.rank - 1] : ''
    const rankText = medal || `#${sponsor.rank}`
    
    svg += `  <text class="rank text" x="30" y="${rowY + 7}" text-anchor="start">${rankText}</text>\n`
    
    const displayName = sponsor.isAnonymous ? `🎭 ${sponsor.anonAlias}` : sponsor.displayName
    const truncatedName = displayName.length > 30 ? displayName.substring(0, 27) + '...' : displayName
    svg += `  <text class="name text" x="100" y="${rowY + 7}" text-anchor="start">${truncatedName}</text>\n`
    
    const amount = `$${sponsor.lifetimeTotalUsd.toFixed(2)}`
    svg += `  <text class="amount text" x="620" y="${rowY + 7}" text-anchor="end">${amount}</text>\n`
    
    const statusEmoji = sponsor.isActive ? '✅' : '⏸️'
    svg += `  <text class="status text" x="770" y="${rowY + 7}" text-anchor="middle">${statusEmoji}</text>\n`
    
    y += rowHeight
  }
  
  svg += `</svg>`
  
  return svg
}

async function generateImages(svgContent) {
  try {
    const sharp = (await import('sharp')).default
    
    const pngBuffer = await sharp(Buffer.from(svgContent))
      .png()
      .toBuffer()
    
    const webpBuffer = await sharp(Buffer.from(svgContent))
      .webp({ quality: 90 })
      .toBuffer()
    
    const ogBuffer = await sharp(Buffer.from(svgContent))
      .resize(1200, 630, { fit: 'contain', background: { r: 26, g: 26, b: 26, alpha: 1 } })
      .png()
      .toBuffer()
    
    return { png: pngBuffer, webp: webpBuffer, og: ogBuffer }
  } catch (error) {
    console.error('Error generating images:', error)
    return null
  }
}

async function getGitShortSha() {
  try {
    const { execSync } = await import('child_process')
    const sha = execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim()
    return sha
  } catch (error) {
    return 'unknown'
  }
}

async function main() {
  console.log('🚀 Generating sponsors leaderboard...')
  
  const sponsorsPath = path.join(__dirname, '..', 'sponsors.json')
  if (!fs.existsSync(sponsorsPath)) {
    console.error('❌ sponsors.json not found!')
    process.exit(1)
  }
  
  const sponsorsData = JSON.parse(fs.readFileSync(sponsorsPath, 'utf8'))
  console.log(`📊 Found ${sponsorsData.length} sponsor entries`)
  
  const rates = await fetchExchangeRates()
  console.log('💱 Exchange rates fetched')
  
  const sponsors = aggregateSponsors(sponsorsData, rates)
  console.log(`👥 Aggregated into ${sponsors.length} unique sponsors`)
  
  const leaderboards = generateLeaderboards(sponsors)
  console.log('📈 Leaderboards generated')
  
  const activeCount = sponsors.filter(s => s.isActive).length
  const pastCount = sponsors.filter(s => !s.isActive).length
  const overallUsd = sponsors.reduce((sum, s) => sum + s.lifetimeTotalUsd, 0)
  
  const totals = {
    overallUsd,
    activeCount,
    pastCount,
  }
  
  const shortSha = await getGitShortSha()
  
  const outputJson = {
    version: 1,
    generatedAt: new Date().toISOString(),
    gitSha: shortSha,
    leaderboards,
    totals,
  }
  
  const outputDir = path.join(__dirname, '..')
  
  fs.writeFileSync(
    path.join(outputDir, 'leaderboard.json'),
    JSON.stringify(outputJson, null, 2),
    'utf8'
  )
  console.log('✅ leaderboard.json written')
  
  const markdown = generateMarkdown(leaderboards, totals)
  fs.writeFileSync(
    path.join(outputDir, 'leaderboard.md'),
    markdown,
    'utf8'
  )
  console.log('✅ leaderboard.md written')
  
  const svg = await generateSVG(leaderboards, totals)
  fs.writeFileSync(
    path.join(outputDir, 'leaderboard.svg'),
    svg,
    'utf8'
  )
  console.log('✅ leaderboard.svg written')
  
  const images = await generateImages(svg)
  if (images) {
    fs.writeFileSync(path.join(outputDir, 'leaderboard.png'), images.png)
    console.log('✅ leaderboard.png written')
    
    fs.writeFileSync(path.join(outputDir, 'leaderboard.webp'), images.webp)
    console.log('✅ leaderboard.webp written')
    
    fs.writeFileSync(path.join(outputDir, 'leaderboard-og.png'), images.og)
    console.log('✅ leaderboard-og.png written')
  }
  
  console.log('\n🎉 Leaderboard generation complete!')
  console.log(`\n📦 CDN URLs:`)
  console.log(`   https://cdn.jsdelivr.net/gh/<owner>/<repo>@latest/leaderboard.json?v=${shortSha}`)
  console.log(`   https://cdn.jsdelivr.net/gh/<owner>/<repo>@latest/leaderboard.svg?v=${shortSha}`)
}

main().catch(error => {
  console.error('❌ Error:', error)
  process.exit(1)
})
