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
          const userId = searchParams.get('userId');
          const status = searchParams.get('status');
          let orders = db.getOrders();

          // Filter by userId if provided
          if (userId) {
            orders = db.getOrdersByUserId(userId);
          }

          // Filter by status if provided
          if (status) {
            orders = orders.filter(order => order.status === status);
          }

          // Enrich orders with user and product data
          const enrichedOrders = orders.map(order => {
            const orderUser = db.getUserById(order.userId);
            const product = db.getProductById(order.productId);
            
            return {
              ...order,
              user: orderUser ? { 
                id: orderUser.id, 
                name: orderUser.name, 
                email: orderUser.email 
              } : null,
              product: product || null
            };
          });

          return { data: enrichedOrders };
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
    const { userId, productId, quantity = 1, status = 'pending' } = await request.json();
    
    if (!userId || !productId) {
      return NextResponse.json({ 
        error: 'User ID and Product ID are required' 
      }, { status: 400 });
    }

    // Verify user and product exist
    const orderUser = db.getUserById(userId);
    const product = db.getProductById(productId);
    
    if (!orderUser) {
      return NextResponse.json({ error: 'User not found' }, { status: 400 });
    }
    
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 400 });
    }

    const newOrder = db.createOrder({ 
      userId, 
      productId, 
      quantity: parseInt(quantity),
      status
    });
    
    const response = NextResponse.json({ data: newOrder }, { status: 201 });
    
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
    response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());
    
    return response;
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}