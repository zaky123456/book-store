import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { quantity } = body;
    const cartItemId = params.id;

    if (quantity === undefined || quantity < 1) {
      return NextResponse.json(
        { error: 'Valid quantity is required' },
        { status: 400 }
      );
    }

    // Get current cart item
    const currentItem = await db.cartItem.findUnique({
      where: { id: cartItemId },
      include: {
        book: {
          include: { inventory: true }
        }
      }
    });

    if (!currentItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    // Check if sufficient stock is available
    if (currentItem.book.inventory.quantity < quantity) {
      return NextResponse.json(
        { error: 'Insufficient stock' },
        { status: 400 }
      );
    }

    // Calculate quantity difference
    const quantityDiff = quantity - currentItem.quantity;

    // Update cart item
    const updatedItem = await db.cartItem.update({
      where: { id: cartItemId },
      data: { quantity }
    });

    // Update inventory reserved quantity
    await db.inventory.update({
      where: { bookId: currentItem.bookId },
      data: {
        reserved: {
          increment: quantityDiff
        }
      }
    });

    return NextResponse.json(updatedItem);
  } catch (error) {
    console.error('Error updating cart item:', error);
    return NextResponse.json(
      { error: 'Failed to update cart item' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const cartItemId = params.id;

    // Get cart item before deletion
    const cartItem = await db.cartItem.findUnique({
      where: { id: cartItemId }
    });

    if (!cartItem) {
      return NextResponse.json(
        { error: 'Cart item not found' },
        { status: 404 }
      );
    }

    // Delete cart item
    await db.cartItem.delete({
      where: { id: cartItemId }
    });

    // Update inventory reserved quantity
    await db.inventory.update({
      where: { bookId: cartItem.bookId },
      data: {
        reserved: {
          decrement: cartItem.quantity
        }
      }
    });

    return NextResponse.json({ message: 'Item removed from cart' });
  } catch (error) {
    console.error('Error removing cart item:', error);
    return NextResponse.json(
      { error: 'Failed to remove item from cart' },
      { status: 500 }
    );
  }
}