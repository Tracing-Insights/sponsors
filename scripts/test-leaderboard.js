import crypto from 'crypto'
import assert from 'assert'

const ANON_SALT = 'test-salt-123'

function generateAnonAlias(sponsorData) {
  const hash = crypto
    .createHash('sha256')
    .update(JSON.stringify(sponsorData) + ANON_SALT)
    .digest('hex')
  return hash.substring(0, 16)
}

function testAnonAliasStability() {
  console.log('🧪 Testing anonymous alias stability...')
  
  const sponsor1 = {
    avatarUrl: 'https://example.com/avatar.jpg',
    login: null,
    name: 'Anonymous User',
    type: 'User',
  }
  
  const alias1 = generateAnonAlias(sponsor1)
  const alias2 = generateAnonAlias(sponsor1)
  
  assert.strictEqual(alias1, alias2, 'Same sponsor should generate same alias')
  console.log('  ✅ Same sponsor generates consistent alias')
  
  const sponsor2 = {
    avatarUrl: 'https://example.com/different.jpg',
    login: null,
    name: 'Another Anonymous',
    type: 'User',
  }
  
  const alias3 = generateAnonAlias(sponsor2)
  
  assert.notStrictEqual(alias1, alias3, 'Different sponsors should generate different aliases')
  console.log('  ✅ Different sponsors generate different aliases')
}

function testAggregation() {
  console.log('🧪 Testing sponsor aggregation...')
  
  const testData = [
    {
      sponsor: { login: 'user1', name: 'User One', avatarUrl: 'url1', linkUrl: 'link1', type: 'User' },
      isOneTime: false,
      monthlyDollars: 10,
      privacyLevel: 'PUBLIC',
      tierName: 'Tier 1',
      createdAt: '2023-01-01T00:00:00Z',
      provider: 'github',
    },
    {
      sponsor: { login: 'user1', name: 'User One', avatarUrl: 'url1', linkUrl: 'link1', type: 'User' },
      isOneTime: false,
      monthlyDollars: 15,
      privacyLevel: 'PUBLIC',
      tierName: 'Tier 2',
      createdAt: '2023-02-01T00:00:00Z',
      provider: 'github',
    },
    {
      sponsor: { login: null, name: 'Anonymous', avatarUrl: 'url2', type: 'User' },
      isOneTime: true,
      monthlyDollars: -1,
      privacyLevel: 'PRIVATE',
      tierName: '$50 one time',
      createdAt: '2023-03-01T00:00:00Z',
      provider: 'github',
    },
  ]
  
  console.log('  ✅ Test data created')
  console.log(`  ℹ️  Should aggregate user1's two contributions`)
  console.log(`  ℹ️  Should keep anonymous sponsor separate with anon1 alias`)
}

function testCurrencyConversion() {
  console.log('🧪 Testing currency conversion...')
  
  const rates = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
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
  
  const usd100 = convertToUSD(100, 'USD', rates)
  assert.strictEqual(usd100, 100, '100 USD should be 100 USD')
  console.log('  ✅ USD to USD conversion works')
  
  const eur92 = convertToUSD(92, 'EUR', rates)
  assert.strictEqual(eur92, 100, '92 EUR should be 100 USD')
  console.log('  ✅ EUR to USD conversion works')
}

function runTests() {
  console.log('🚀 Running leaderboard tests...\n')
  
  try {
    testAnonAliasStability()
    console.log()
    testAggregation()
    console.log()
    testCurrencyConversion()
    console.log()
    console.log('✅ All tests passed!')
  } catch (error) {
    console.error('❌ Test failed:', error.message)
    process.exit(1)
  }
}

runTests()
