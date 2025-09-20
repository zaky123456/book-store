import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    // Check if user exists, if not create a mock user
    let user = await db.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      // Create mock user for demo purposes
      user = await db.user.create({
        data: {
          id: userId,
          email: `user-${userId}@example.com`,
          password: "mock-password",
          name: "Mock User",
          role: "CUSTOMER",
          verified: true
        }
      });
    }

    // Get user's cart with items
    const cart = await db.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            book: {
              select: {
                id: true,
                title: true,
                author: true,
                coverImage: true,
                price: true,
                originalPrice: true,
                discount: true,
                inventory: true
              }
            }
          }
        }
      }
    });

    if (!cart) {
      // Create new cart if it doesn't exist
      const newCart = await db.cart.create({
        data: {
          userId,
          isActive: true
        },
        include: {
          items: {
            include: {
              book: {
                select: {
                  id: true,
                  title: true,
                  author: true,
                  coverImage: true,
                  price: true,
                  originalPrice: true,
                  discount: true,
                  inventory: true
                }
              }
            }
          }
        }
      });
      return NextResponse.json(newCart);
    }

    return NextResponse.json(cart);
  } catch (error) {
    console.error('Error fetching cart:', error);
    return NextResponse.json(
      { error: 'Failed to fetch cart' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, bookId, quantity = 1 } = body;

    if (!userId || !bookId) {
      return NextResponse.json(
        { error: 'User ID and Book ID are required' },
        { status: 400 }
      );
    }

    // Check if user exists, if not create a mock user
    let user = await db.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      // Create mock user for demo purposes
      user = await db.user.create({
        data: {
          id: userId,
          email: `user-${userId}@example.com`,
          password: "mock-password",
          name: "Mock User",
          role: "CUSTOMER",
          verified: true
        }
      });
    }

    // Check if book exists and has sufficient stock
    const book = await db.book.findUnique({
      where: { id: bookId },
      include: { inventory: true }
    });

    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    if (!book.inventory || book.inventory.quantity < quantity) {
      return NextResponse.json(
        { error: 'Insufficient stock' },
        { status: 400 }
      );
    }

    // Get or create user's cart
    let cart = await db.cart.findUnique({
      where: { userId }
    });

    if (!cart) {
      cart = await db.cart.create({
        data: {
          userId,
          isActive: true
        }
      });
    }

    // Check if item already exists in cart
    const existingItem = await db.cartItem.findUnique({
      where: {
        cartId_bookId: {
          cartId: cart.id,
          bookId
        }
      }
    });

    let cartItem;

    if (existingItem) {
      // Update quantity if item exists
      const newQuantity = existingItem.quantity + quantity;
      
      // Check stock again
      if (book.inventory.quantity < newQuantity) {
        return NextResponse.json(
          { error: 'Insufficient stock' },
          { status: 400 }
        );
      }

      cartItem = await db.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity }
      });
    } else {
      // Create new cart item
      cartItem = await db.cartItem.create({
        data: {
          cartId: cart.id,
          bookId,
          quantity,
          price: book.price
        }
      });
    }

    // Update inventory reserved quantity
    await db.inventory.update({
      where: { bookId },
      data: {
        reserved: {
          increment: quantity
        }
      }
    });

    // Fetch updated cart with items
    const updatedCart = await db.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          include: {
            book: {
              select: {
                id: true,
                title: true,
                author: true,
                coverImage: true,
                price: true,
                originalPrice: true,
                discount: true,
                inventory: true
              }
            }
          }
        }
      }
    });

    return NextResponse.json(updatedCart);
  } catch (error) {
    console.error('Error adding to cart:', error);
    return NextResponse.json(
      { error: 'Failed to add item to cart' },
      { status: 500 }
    );
  }
}