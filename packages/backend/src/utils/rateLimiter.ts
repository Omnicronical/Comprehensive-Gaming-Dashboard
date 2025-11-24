import { RateLimitConfig } from '../types/platform';

interface RateLimitBucket {
  tokens: number;
  lastRefill: Date;
}

/**
 * Token bucket rate limiter
 */
export class RateLimiter {
  private buckets: Map<string, RateLimitBucket> = new Map();
  private config: RateLimitConfig;

  constructor(config: RateLimitConfig) {
    this.config = config;
  }

  /**
   * Check if a request can be made
   */
  async canMakeRequest(key: string): Promise<boolean> {
    const bucket = this.getBucket(key);
    this.refillBucket(bucket);

    return bucket.tokens > 0;
  }

  /**
   * Consume a token (make a request)
   */
  async consumeToken(key: string): Promise<void> {
    const bucket = this.getBucket(key);
    this.refillBucket(bucket);

    if (bucket.tokens <= 0) {
      throw new Error('Rate limit exceeded');
    }

    bucket.tokens--;
  }

  /**
   * Wait until a token is available
   */
  async waitForToken(key: string): Promise<void> {
    while (!(await this.canMakeRequest(key))) {
      // Wait 1 second before checking again
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
    await this.consumeToken(key);
  }

  /**
   * Get or create bucket for key
   */
  private getBucket(key: string): RateLimitBucket {
    let bucket = this.buckets.get(key);

    if (!bucket) {
      bucket = {
        tokens: this.config.requestsPerMinute,
        lastRefill: new Date(),
      };
      this.buckets.set(key, bucket);
    }

    return bucket;
  }

  /**
   * Refill bucket based on time elapsed
   */
  private refillBucket(bucket: RateLimitBucket): void {
    const now = new Date();
    const secondsElapsed = (now.getTime() - bucket.lastRefill.getTime()) / 1000;

    if (secondsElapsed >= 60) {
      // Refill per minute
      const minutesElapsed = Math.floor(secondsElapsed / 60);
      bucket.tokens = Math.min(
        this.config.requestsPerMinute,
        bucket.tokens + minutesElapsed * this.config.requestsPerMinute
      );
      bucket.lastRefill = now;
    }
  }

  /**
   * Get remaining tokens
   */
  getRemainingTokens(key: string): number {
    const bucket = this.getBucket(key);
    this.refillBucket(bucket);
    return bucket.tokens;
  }

  /**
   * Reset rate limiter for a key
   */
  reset(key: string): void {
    this.buckets.delete(key);
  }

  /**
   * Clear all rate limiters
   */
  clearAll(): void {
    this.buckets.clear();
  }
}

// Global rate limiter instances for each platform
const rateLimiters = new Map<string, RateLimiter>();

/**
 * Get or create rate limiter for a platform
 */
export function getRateLimiter(platform: string, config: RateLimitConfig): RateLimiter {
  let limiter = rateLimiters.get(platform);

  if (!limiter) {
    limiter = new RateLimiter(config);
    rateLimiters.set(platform, limiter);
  }

  return limiter;
}
