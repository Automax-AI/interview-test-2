// BROKEN RATE LIMITER - This is what you need to replace!
// Issues: 
// - Same limit for all users
// - No burst handling
// - Hard blocks instead of graceful degradation
// - Memory leaks (never cleans up old entries)
// - No monitoring/analytics

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetTime: number;
  message: string | null;
}

class BrokenRateLimiter {
  private requests: Map<string, number[]>;
  private limit: number;
  private windowMs: number;

  constructor() {
    this.requests = new Map(); // userId -> array of timestamps
    this.limit = 100; // requests per minute - same for everyone!
    this.windowMs = 60 * 1000; // 1 minute
  }

  isAllowed(userId: string): RateLimitResult {
    const now = Date.now();
    const userRequests = this.requests.get(userId) || [];
    
    // Remove old requests (but this creates memory issues with many users)
    const recentRequests = userRequests.filter(timestamp => 
      now - timestamp < this.windowMs
    );
    
    if (recentRequests.length >= this.limit) {
      // Hard block - no graceful degradation
      return {
        allowed: false,
        remaining: 0,
        resetTime: now + this.windowMs,
        message: "Rate limit exceeded. Try again later."
      };
    }
    
    // Add current request
    recentRequests.push(now);
    this.requests.set(userId, recentRequests);
    
    return {
      allowed: true,
      remaining: this.limit - recentRequests.length,
      resetTime: now + this.windowMs,
      message: null
    };
  }

  // No analytics or monitoring methods
  // No way to get current usage stats
  // No way to configure limits per user tier
  // No cleanup mechanism
}

const rateLimiter = new BrokenRateLimiter();

export default rateLimiter;