/** An example portfolio, so the app has something to show. The purchases are made up; prices are replaced by live ones. */
const hold = (symbol, name, type, sector, quantity, avgPrice, currentPrice) => ({
  id: symbol, symbol, name, type, sector, quantity, avgPrice, currentPrice, previousClose: null, priceAt: null, priceFrom: null,
});

export const SAMPLE_HOLDINGS = [
  hold('RELIANCE.NS', 'Reliance Industries', 'stock', 'Energy', 25, 1180, 1290),
  hold('TCS.NS', 'Tata Consultancy Services', 'stock', 'Technology', 15, 3600, 2475),
  hold('HDFCBANK.NS', 'HDFC Bank', 'stock', 'Banking', 80, 760, 900),
  hold('INFY.NS', 'Infosys', 'stock', 'Technology', 30, 1400, 1300),
  hold('ICICIBANK.NS', 'ICICI Bank', 'stock', 'Banking', 50, 950, 1300),
  hold('AXISBANK.NS', 'Axis Bank', 'stock', 'Banking', 35, 1050, 1200),
  hold('BTC', 'Bitcoin', 'crypto', 'Crypto', 0.09, 3800000, 4586000),
  hold('ETH', 'Ethereum', 'crypto', 'Crypto', 0.6, 185000, 146000),
  hold('PPFAS-MF', 'Parag Parikh Flexi Cap Fund', 'mutualfund', 'Mixed fund', 1500, 58.5, 96.3),
  hold('NIFTYBEES.NS', 'Nippon India Nifty 50 ETF', 'etf', 'Index', 400, 210, 280),
  hold('USD/INR', 'US dollars', 'forex', 'Currency', 500, 83.5, 90),
];
export const SAMPLE_CASH = 50000;

/** Dated from today, so the example never goes stale. */
export function sampleGoals(now = new Date()) {
  const inYears = (n) => new Date(now.getFullYear() + n, now.getMonth(), 1, 12).toISOString();
  return [
    { id: 'house', name: 'House down payment', target: 3000000, saved: 1250000, monthly: 25000, by: inYears(4), growth: 9 },
    { id: 'retire', name: 'Retirement', target: 50000000, saved: 3200000, monthly: 30000, by: inYears(20), growth: 11 },
    { id: 'rainy', name: 'Emergency fund', target: 600000, saved: 420000, monthly: 12000, by: inYears(2), growth: 6 },
  ];
}

/** What can be added by name. Each has a price source in prices.js. */
export const CATALOGUE = [
  ['RELIANCE.NS', 'Reliance Industries', 'stock', 'Energy'],
  ['TCS.NS', 'Tata Consultancy Services', 'stock', 'Technology'],
  ['HDFCBANK.NS', 'HDFC Bank', 'stock', 'Banking'],
  ['INFY.NS', 'Infosys', 'stock', 'Technology'],
  ['ICICIBANK.NS', 'ICICI Bank', 'stock', 'Banking'],
  ['HINDUNILVR.NS', 'Hindustan Unilever', 'stock', 'Consumer goods'],
  ['ITC.NS', 'ITC', 'stock', 'Consumer goods'],
  ['SBIN.NS', 'State Bank of India', 'stock', 'Banking'],
  ['BHARTIARTL.NS', 'Bharti Airtel', 'stock', 'Telecom'],
  ['KOTAKBANK.NS', 'Kotak Mahindra Bank', 'stock', 'Banking'],
  ['LT.NS', 'Larsen & Toubro', 'stock', 'Infrastructure'],
  ['WIPRO.NS', 'Wipro', 'stock', 'Technology'],
  ['AXISBANK.NS', 'Axis Bank', 'stock', 'Banking'],
  ['MARUTI.NS', 'Maruti Suzuki', 'stock', 'Cars'],
  ['SUNPHARMA.NS', 'Sun Pharma', 'stock', 'Pharma'],
  ['ADANIENT.NS', 'Adani Enterprises', 'stock', 'Conglomerate'],
  ['TITAN.NS', 'Titan', 'stock', 'Consumer goods'],
  ['BTC', 'Bitcoin', 'crypto', 'Crypto'],
  ['ETH', 'Ethereum', 'crypto', 'Crypto'],
  ['SOL', 'Solana', 'crypto', 'Crypto'],
  ['XRP', 'XRP', 'crypto', 'Crypto'],
  ['DOGE', 'Dogecoin', 'crypto', 'Crypto'],
  ['PPFAS-MF', 'Parag Parikh Flexi Cap Fund', 'mutualfund', 'Mixed fund'],
  ['NIFTYBEES.NS', 'Nippon India Nifty 50 ETF', 'etf', 'Index'],
  ['GOLDBEES.NS', 'Nippon India Gold ETF', 'etf', 'Gold'],
  ['USD/INR', 'US dollars', 'forex', 'Currency'],
  ['EUR/INR', 'Euros', 'forex', 'Currency'],
  ['GBP/INR', 'British pounds', 'forex', 'Currency'],
].map(([symbol, name, type, sector]) => ({ symbol, name, type, sector }));
