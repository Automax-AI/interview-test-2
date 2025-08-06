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
  
  // Add rate limit headers
  const response = NextResponse.json(
    !rateLimitResult.allowed 
      ? { 
          error: 'Rate limit exceeded',
          message: rateLimitResult.message,
          retryAfter: Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000)
        }
      : (() => {
          const { searchParams } = new URL(request.url);
          const category = searchParams.get('category');
          const minPrice = searchParams.get('minPrice');
          const maxPrice = searchParams.get('maxPrice');
          let products = db.getProducts();

          // Apply filters if provided
          if (category) {
            products = products.filter(p => 
              p.category.toLowerCase().includes(category.toLowerCase())
            );
          }
          
          if (minPrice) {
            products = products.filter(p => p.price >= parseFloat(minPrice));
          }
          
          if (maxPrice) {
            products = products.filter(p => p.price <= parseFloat(maxPrice));
          }

          return { data: products };
        })(),
    { status: !rateLimitResult.allowed ? 429 : 200 }
  );
  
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
    const { name, price, category } = await request.json();
    
    if (!name || !price || !category) {
      return NextResponse.json({ 
        error: 'Name, price, and category are required' 
      }, { status: 400 });
    }

    const newProduct = db.createProduct({ 
      name, 
      price: parseFloat(price), 
      category 
    });
    
    const response = NextResponse.json({ data: newProduct }, { status: 201 });
    
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
    response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());
    
    return response;
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}