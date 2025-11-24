/**
 * Data transformation utilities for normalizing platform data
 */

/**
 * Normalize game title for cross-platform matching
 * Removes special characters, converts to lowercase, removes common suffixes
 */
export function normalizeGameTitle(title: string): string {
  return title
    .toLowerCase()
    .replace(/[™®©]/g, '') // Remove trademark symbols
    .replace(/[:\-–—]/g, ' ') // Replace punctuation with spaces
    .replace(/\s+/g, ' ') // Normalize whitespace
    .replace(
      /\s*(goty|game of the year|edition|remastered|definitive|enhanced|complete|deluxe|ultimate|gold|premium|standard)\s*$/i,
      ''
    ) // Remove edition suffixes
    .trim();
}

/**
 * Convert playtime to minutes
 * Handles various input formats (minutes, hours, seconds)
 */
export function normalizePlaytimeToMinutes(
  value: number,
  unit: 'minutes' | 'hours' | 'seconds' = 'minutes'
): number {
  switch (unit) {
    case 'hours':
      return Math.round(value * 60);
    case 'seconds':
      return Math.round(value / 60);
    case 'minutes':
    default:
      return Math.round(value);
  }
}

/**
 * Currency conversion rates (simplified - in production, use a real API)
 * Base currency: USD
 */
const CURRENCY_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  GBP: 0.79,
  JPY: 149.5,
  CAD: 1.36,
  AUD: 1.52,
  CNY: 7.24,
  INR: 83.12,
  BRL: 4.97,
  RUB: 92.5,
};

/**
 * Convert currency to USD
 */
export function convertToUSD(amount: number, fromCurrency: string): number {
  const rate = CURRENCY_RATES[fromCurrency.toUpperCase()];
  if (!rate) {
    console.warn(`Unknown currency: ${fromCurrency}, defaulting to USD`);
    return amount;
  }
  return amount / rate;
}

/**
 * Convert USD to target currency
 */
export function convertFromUSD(amount: number, toCurrency: string): number {
  const rate = CURRENCY_RATES[toCurrency.toUpperCase()];
  if (!rate) {
    console.warn(`Unknown currency: ${toCurrency}, defaulting to USD`);
    return amount;
  }
  return amount * rate;
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return formatter.format(amount);
}

/**
 * Calculate achievement rarity percentage
 * @param unlockedCount Number of users who unlocked this achievement
 * @param totalUsers Total number of users who own the game
 */
export function calculateAchievementRarity(unlockedCount: number, totalUsers: number): number {
  if (totalUsers === 0) return 0;
  return Math.round((unlockedCount / totalUsers) * 100 * 100) / 100; // Round to 2 decimal places
}

/**
 * Get rarity tier based on percentage
 */
export function getAchievementRarityTier(
  rarityPercent: number
): 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary' {
  if (rarityPercent >= 50) return 'common';
  if (rarityPercent >= 25) return 'uncommon';
  if (rarityPercent >= 10) return 'rare';
  if (rarityPercent >= 1) return 'epic';
  return 'legendary';
}
