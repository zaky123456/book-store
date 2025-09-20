import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const lowStock = searchParams.get('lowStock') === 'true';

    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    
    if (search) {
      where.OR = [
        { book: { title: { contains: search, mode: 'insensitive' } } },
        { book: { author: { contains: search, mode: 'insensitive' } } },
        { book: { isbn: { contains: search, mode: 'insensitive' } } }
      ];
    }

    if (category) {
      where.book = {
        ...where.book,
        categories: {
          some: {
            category: {
              name: { contains: category, mode: 'insensitive' }
            }
          }
        }
      };
    }

    if (lowStock) {
      where.AND = [
        ...where.AND || [],
        {
          OR: [
            { quantity: { lte: 5 } },
            { 
              quantity: { 
                lte: db.raw('reserved * 2') 
              } 
            }
          ]
        }
      ];
    }

    // Get inventory with book details
    const [inventory, total] = await Promise.all([
      db.inventory.findMany({
        where,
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
        },
        skip,
        take: limit,
        orderBy: [
          { lastUpdated: 'desc' }
        ]
      }),
      db.inventory.count({ where })
    ]);

    // Calculate inventory statistics
    const stats = await db.inventory.aggregate({
      _sum: {
        quantity: true,
        reserved: true
      },
      _count: {
        _all: true
      },
      where: {
        book: {
          isActive: true
        }
      }
    });

    const lowStockCount = await db.inventory.count({
      where: {
        AND: [
          { book: { isActive: true } },
          {
            OR: [
              { quantity: { lte: 5 } },
              { 
                quantity: { 
                  lte: db.raw('reserved * 2') 
                } 
              }
            ]
          }
        ]
      }
    });

    const outOfStockCount = await db.inventory.count({
      where: {
        AND: [
          { book: { isActive: true } },
          { quantity: 0 }
        ]
      }
    });

    return NextResponse.json({
      inventory,
      stats: {
        totalBooks: stats._count._all,
        totalQuantity: stats._sum.quantity || 0,
        totalReserved: stats._sum.reserved || 0,
        lowStockCount,
        outOfStockCount
      },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });

  } catch (error) {
    console.error('Error fetching inventory:', error);
    return NextResponse.json(
      { error: 'Failed to fetch inventory' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookId, quantity, threshold } = body;

    if (!bookId || quantity === undefined) {
      return NextResponse.json(
        { error: 'Book ID and quantity are required' },
        { status: 400 }
      );
    }

    // Check if book exists
    const book = await db.book.findUnique({
      where: { id: bookId }
    });

    if (!book) {
      return NextResponse.json(
        { error: 'Book not found' },
        { status: 404 }
      );
    }

    // Check if inventory record already exists
    const existingInventory = await db.inventory.findUnique({
      where: { bookId }
    });

    let inventory;

    if (existingInventory) {
      // Update existing inventory
      inventory = await db.inventory.update({
        where: { bookId },
        data: {
          quantity: quantity,
          threshold: threshold || existingInventory.threshold,
          lastUpdated: new Date()
        }
      });
    } else {
      // Create new inventory record
      inventory = await db.inventory.create({
        data: {
          bookId,
          quantity,
          threshold: threshold || 5,
          lastUpdated: new Date()
        }
      });
    }

    return NextResponse.json({
      inventory,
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