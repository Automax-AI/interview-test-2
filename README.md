# API Rate Limiting Assessment

## Scenario
Your company's API is getting hammered. Some customers are hitting endpoints 1000+ times per minute, killing performance for everyone else. The current "solution" is a basic rate limiter that's either too strict (blocks legitimate users) or too loose (doesn't help). 

**Your task:** Build an intelligent rate limiting system in 6 hours.

## Current State (What's Broken)

The existing rate limiter (`lib/rateLimiter.ts`) has major issues:
- ❌ Same limit for all users (100 req/min)
- ❌ No burst handling for legitimate traffic spikes
- ❌ Hard blocks instead of graceful degradation  
- ❌ Memory leaks (never cleans up old entries)
- ❌ No monitoring, analytics, or visibility
- ❌ No configuration per user tier

## Your Challenge

Build a complete intelligent rate limiting system with:

### 1. Smart Rate Limiting (2.5 hours)
- **Different limits per user tier:**
  - Free: 100 requests/hour
  - Paid: 1000 requests/hour  
  - Enterprise: 10000 requests/hour
- **Burst allowances** for legitimate traffic spikes
- **Gradual limiting** instead of hard blocks (slow down before blocking)
- **Multi-dimensional tracking** (IP + user + endpoint)

### 2. Real-time Dashboard (2 hours)
Replace the empty `components/Dashboard.js` with:
- Live API usage metrics across all endpoints
- Top abusers identification
- System health indicators
- Manual override controls for support team
- Real-time updates (WebSocket or polling)

### 3. Monitoring & Alerts (1.5 hours)
- Automated abuse pattern detection
- Performance impact tracking
- Customer communication system (when they hit limits)
- Historical analytics and trends

## Technical Requirements

- ✅ Handle 100+ concurrent users smoothly
- ✅ Dashboard updates in real-time
- ✅ Rate limit data persists across server restarts
- ✅ Proper error handling and edge cases
- ✅ Different strategies for different abuse patterns

## Getting Started

```bash
npm install
npm run dev
```

Visit: http://localhost:3000

**Note:** This project uses TypeScript for better type safety. All core files have been converted from `.js` to `.ts`.

## API Endpoints to Test With

All endpoints require `X-API-Key` header:

**Available API Keys:**
- `free-user-key-123` (Free tier user)
- `paid-user-key-456` (Paid tier user)  
- `enterprise-key-789` (Enterprise tier user)

*Additional API keys available in `src/lib/db.ts` for testing various scenarios (12 total users with different tiers)*

**Test the APIs:**
```bash
# Get users
curl -H "X-API-Key: free-user-key-123" http://localhost:3000/api/users

# Get products (with filtering)
curl -H "X-API-Key: paid-user-key-456" http://localhost:3000/api/products?category=Electronics

# Get orders  
curl -H "X-API-Key: enterprise-key-789" http://localhost:3000/api/orders?status=pending
```

**Database includes:** 12 users (mixed tiers), 20 products (5 categories), 18 orders (various statuses) for comprehensive testing.

## Deliverables

1. **Working intelligent rate limiting system**
   - Replace `lib/rateLimiter.ts` with your solution
   - Update API endpoints to use the new system
   - Ensure different limits per user tier

2. **Real-time monitoring dashboard** 
   - Complete the `components/Dashboard.js`
   - Show live metrics and controls
   - Include manual override capabilities

3. **Configuration guide** (brief document)
   - How to adjust limits for different customer tiers
   - How support team can use manual controls
   - How to handle VIP customer requests

## Evaluation Criteria

- **System Design:** Architecture choices and scalability
- **Code Quality:** Clean, maintainable, well-structured code  
- **User Experience:** How gracefully does it handle limits?
- **Monitoring:** Visibility into system behavior and abuse patterns
- **Operational:** Can the support team actually use this?

## Testing Scenarios

During your demo, we'll simulate:
- Traffic spikes from legitimate users
- Sustained abuse patterns
- Mixed traffic (free + paid + enterprise users)
- A "VIP customer needs higher limits" scenario

## Bonus Points

- WebSocket real-time updates
- Intelligent abuse pattern detection
- Automatic scaling suggestions
- Customer notification system
- Historical trend analysis

---

**Time limit: 6 hours**  
**Focus on:** Building something that would actually work in production

Good luck! 🚀