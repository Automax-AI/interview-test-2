import db from '@/lib/db';
import rateLimiter from '@/lib/rateLimiter';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  // Extract API key from headers
  const apiKey = request.headers.get('x-api-key');
  
  if (!apiKey) {
    return NextResponse.json({ error: 'API key required' }, { status: 401 });
  }

  // Get user from API key
  const user = db.getUserByApiKey(apiKey);
  if (!user) {
    return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
  }

  // Apply rate limiting
  const rateLimitResult = rateLimiter.isAllowed(user.id);
  
  const response = NextResponse.json(
    !rateLimitResult.allowed 
      ? { 
          error: 'Rate limit exceeded',
          message: rateLimitResult.message,
          retryAfter: Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)
        }
      : { data: db.getUsers().map(u => ({
          id: u.id,
          name: u.name,
          email: u.email,
          tier: u.tier
        })) },
    { status: !rateLimitResult.allowed ? 429 : 200 }
  );
  
  // Add rate limit headers
  response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
  response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());
  
  return response;
}

export async function POST(request: NextRequest) {
  // Extract API key from headers
  const apiKey = request.headers.get('x-api-key');
  
  if (!apiKey) {
    return NextResponse.json({ error: 'API key required' }, { status: 401 });
  }

  // Get user from API key
  const user = db.getUserByApiKey(apiKey);
  if (!user) {
    return NextResponse.json({ error: 'Invalid API key' }, { status: 401 });
  }

  // Apply rate limiting
  const rateLimitResult = rateLimiter.isAllowed(user.id);
  
  if (!rateLimitResult.allowed) {
    const response = NextResponse.json({ 
      error: 'Rate limit exceeded',
      message: rateLimitResult.message,
      retryAfter: Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)
    }, { status: 429 });
    
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
    response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());
    return response;
  }

  try {
    const { name, email, tier = 'free' } = await request.json();
    
    if (!name || !email) {
      return NextResponse.json({ error: 'Name and email are required' }, { status: 400 });
    }

    const newUser = db.createUser({ name, email, tier });
    const response = NextResponse.json({ data: newUser }, { status: 201 });
    
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
    response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());
    
    return response;
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}