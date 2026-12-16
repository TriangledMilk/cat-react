// LLM added code - metal price
const SECONDS_PER_DAY = 24 * 60 * 60
const API_HOST = 'metal-sentinel.p.rapidapi.com'

export class MetalPriceError extends Error {
  constructor(message, statusCode = 502) {
    super(message)
    this.name = 'MetalPriceError'
    this.statusCode = statusCode
  }
}

export async function fetchMetalPrice(purchaseDate, metal) {
  const apiKey = process.env.API_KEY
  if (!apiKey) {
    throw new MetalPriceError('The metal price API is not configured.', 500)
  }

  const symbolByMetal = { gold: 'AU', silver: 'AG' }
  const symbol = symbolByMetal[metal]
  if (!symbol) {
    throw new MetalPriceError('Unsupported coin metal.', 400)
  }

  const url = new URL(`https://${API_HOST}/metal-history`)
  url.searchParams.set('symbol', symbol)
  url.searchParams.set('currency', 'CAD')
  url.searchParams.set('startTime', String(purchaseDate))
  url.searchParams.set(
    'endTime',
    String(purchaseDate + SECONDS_PER_DAY - 1),
  )

  let response
  try {
    response = await fetch(url, {
      headers: {
        'x-rapidapi-key': apiKey,
        'x-rapidapi-host': API_HOST,
      },
    })
  } catch {
    throw new MetalPriceError('Unable to contact the metal price service.')
  }

  if (!response.ok) {
    throw new MetalPriceError(
      'The metal price service could not provide a quote for that date.',
    )
  }

  let result
  try {
    result = await response.json()
  } catch {
    throw new MetalPriceError('The metal price service returned invalid data.')
  }

  if (!Array.isArray(result.results)) {
    throw new MetalPriceError('The metal price service returned invalid data.')
  }

  const quote = result.results.find(
    (point) =>
      Number.isSafeInteger(point.timestamp) &&
      Math.floor(point.timestamp / SECONDS_PER_DAY) ===
        Math.floor(purchaseDate / SECONDS_PER_DAY),
  )

  if (!quote) {
    throw new MetalPriceError('No metal price was found for the purchase date.')
  }

  const ask = Number(quote.ask)
  const bid = Number(quote.bid)
  const mid = Number(quote.mid)
  if (![ask, bid, mid].every(Number.isFinite)) {
    throw new MetalPriceError('The metal price service returned an invalid quote.')
  }

  return {
    symbol,
    currency: 'CAD',
    ask,
    bid,
    mid,
    timestamp: quote.timestamp,
  }
}
// LLM added code - metal price
