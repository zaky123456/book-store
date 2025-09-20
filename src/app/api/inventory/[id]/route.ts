import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const inventoryId = params.id;
    const body = await request.json();
    const { quantity, threshold, operation } = body;

    // Get current inventory
    const currentInventory = await db.inventory.findUnique({
      where: { id: inventoryId },
      include: { book: true }
    });

    if (!currentInventory) {
      return NextResponse.json(
        { error: 'Inventory not found' },
        { status: 404 }
      );
    }

    let newQuantity = currentInventory.quantity;
    let newReserved = currentInventory.reserved;

    // Handle different operations
    if (operation) {
      switch (operation) {
        case 'add':
          newQuantity += quantity || 0;
          break;
        case 'subtract':
          newQuantity = Math.max(0, newQuantity - (quantity || 0));
          break;
        case 'reserve':
          if (quantity > newQuantity - newReserved) {
            return NextResponse.json(
              { error: 'Insufficient stock available' },
              { status: 400 }
            );
          }
          newReserved += quantity || 0;
          break;
        case 'release':
          newReserved = Math.max(0, newReserved - (quantity || 0));
          break;
        case 'set':
          newQuantity = quantity || newQuantity;
          break;
        default:
          return NextResponse.json(
            { error: 'Invalid operation' },
            { status: 400 }
          );
      }
    } else {
      // Direct quantity update
      newQuantity = quantity !== undefined ? quantity : newQuantity;
    }

    // Update inventory
    const updatedInventory = await db.inventory.update({
      where: { id: inventoryId },
      data: {
        quantity: newQuantity,
        reserved: newReserved,
        threshold: threshold !== undefined ? threshold : currentInventory.threshold,
        lastUpdated: new Date()
      },
      include: {
        book: {
          include: {
            categories: {
              include: {
                category: true
              }
            }
          }
        }
      }
    });

    // Check for low stock alerts
    const availableStock = newQuantity - newReserved;
    const isLowStock = availableStock <= currentInventory.threshold;
    const isOutOfStock = newQuantity === 0;

    return NextResponse.json({
      inventory: updatedInventory,
      alerts: {
        lowStock: isLowStock,
        outOfStock: isOutOfStock,
        availableStock
      },
      message: 'Inventory updated successfully'
    });

  } catch (error) {
    console.error('Error updating inventory:', error);
    return NextResponse.json(
      { error: 'Failed to update inventory' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const inventoryId = params.id;

    // Check if inventory exists
    const inventory = await db.inventory.findUnique({
      where: { id: inventoryId },
      include: { book: true }
    });

    if (!inventory) {
      return NextResponse.json(
        { error: 'Inventory not found' },
        { status: 404 }
      );
    }

    // Check if there are reserved items
    if (inventory.reserved > 0) {
      return NextResponse.json(
        { error: 'Cannot delete inventory with reserved items' },
        { status: 400 }
      );
    }

    // Delete inventory
    await db.inventory.delete({
      where: { id: inventoryId }
    });

    return NextResponse.json({
      message: 'Inventory deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting inventory:', error);
    return NextResponse.json(
      { error: 'Failed to delete inventory' },
      { status: 500 }
    );
  }
}