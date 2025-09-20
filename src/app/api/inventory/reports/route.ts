import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const reportType = searchParams.get('type') || 'summary';
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let dateFilter = {};
    if (startDate && endDate) {
      dateFilter = {
        lastUpdated: {
          gte: new Date(startDate),
          lte: new Date(endDate)
        }
      };
    }

    switch (reportType) {
      case 'summary':
        return await generateSummaryReport(dateFilter);
      
      case 'low_stock':
        return await generateLowStockReport(dateFilter);
      
      case 'stock_movement':
        return await generateStockMovementReport(dateFilter);
      
      case 'category_analysis':
        return await generateCategoryAnalysisReport(dateFilter);
      
      default:
        return NextResponse.json(
          { error: 'Invalid report type' },
          { status: 400 }
        );
    }

  } catch (error) {
    console.error('Error generating inventory report:', error);
    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}

async function generateSummaryReport(dateFilter: any) {
  const summary = await db.inventory.aggregate({
    _sum: {
      quantity: true,
      reserved: true
    },
    _count: {
      _all: true
    },
    _avg: {
      quantity: true
    },
    where: {
      book: { isActive: true },
      ...dateFilter
    }
  });

  const statusBreakdown = await db.inventory.groupBy({
    by: ['bookId'],
    _sum: {
      quantity: true,
      reserved: true
    },
    where: {
      book: { isActive: true },
      ...dateFilter
    }
  });

  const inStock = statusBreakdown.filter(item => (item._sum.quantity || 0) > 0).length;
  const lowStock = statusBreakdown.filter(item => {
    const available = (item._sum.quantity || 0) - (item._sum.reserved || 0);
    return available <= 5 && available > 0;
  }).length;
  const outOfStock = statusBreakdown.filter(item => (item._sum.quantity || 0) === 0).length;

  return NextResponse.json({
    type: 'summary',
    data: {
      totalBooks: summary._count._all,
      totalQuantity: summary._sum.quantity || 0,
      totalReserved: summary._sum.reserved || 0,
      averageQuantity: Math.round((summary._avg.quantity || 0) * 100) / 100,
      statusBreakdown: {
        inStock,
        lowStock,
        outOfStock
      },
      availableStock: (summary._sum.quantity || 0) - (summary._sum.reserved || 0)
    },
    generatedAt: new Date()
  });
}

async function generateLowStockReport(dateFilter: any) {
  const lowStockItems = await db.inventory.findMany({
    where: {
      book: { isActive: true },
      OR: [
        { quantity: { lte: 5 } },
        {
          AND: [
            { quantity: { gt: 0 } },
            {
              quantity: {
                lte: db.raw('reserved * 2')
              }
            }
          ]
        }
      ],
      ...dateFilter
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
    },
    orderBy: [
      { quantity: 'asc' }
    ]
  });

  const processedItems = lowStockItems.map(item => ({
    id: item.id,
    bookId: item.bookId,
    title: item.book.title,
    author: item.book.author,
    isbn: item.book.isbn,
    categories: item.book.categories.map(bc => bc.category.name),
    currentStock: item.quantity,
    reserved: item.reserved,
    availableStock: item.quantity - item.reserved,
    threshold: item.threshold,
    status: item.quantity === 0 ? 'OUT_OF_STOCK' : 
             item.quantity - item.reserved <= item.threshold ? 'LOW_STOCK' : 'OK',
    lastUpdated: item.lastUpdated,
    daysSinceLastUpdate: Math.floor(
      (Date.now() - new Date(item.lastUpdated).getTime()) / (1000 * 60 * 60 * 24)
    )
  }));

  return NextResponse.json({
    type: 'low_stock',
    data: {
      items: processedItems,
      totalItems: processedItems.length,
      criticalItems: processedItems.filter(item => item.status === 'OUT_OF_STOCK').length,
      warningItems: processedItems.filter(item => item.status === 'LOW_STOCK').length
    },
    generatedAt: new Date()
  });
}

async function generateStockMovementReport(dateFilter: any) {
  // This is a simplified version - in a real system, you'd track stock movements in a separate table
  const inventory = await db.inventory.findMany({
    where: {
      book: { isActive: true },
      ...dateFilter
    },
    include: {
      book: {
        select: {
          title: true,
          author: true,
          price: true
        }
      }
    },
    orderBy: [
      { lastUpdated: 'desc' }
    ]
  });

  // Simulate movement data (in real app, this would come from a movement log table)
  const movements = inventory.map(item => ({
    bookId: item.bookId,
    title: item.book.title,
    author: item.book.author,
    currentStock: item.quantity,
    reserved: item.reserved,
    value: item.quantity * item.book.price,
    lastUpdated: item.lastUpdated,
    movementType: item.quantity > item.reserved ? 'STABLE' : 'HIGH_DEMAND'
  }));

  const totalValue = movements.reduce((sum, item) => sum + item.value, 0);
  const highDemandItems = movements.filter(item => item.movementType === 'HIGH_DEMAND').length;

  return NextResponse.json({
    type: 'stock_movement',
    data: {
      movements,
      summary: {
        totalItems: movements.length,
        totalValue,
        highDemandItems,
        averageValuePerItem: Math.round(totalValue / movements.length)
      }
    },
    generatedAt: new Date()
  });
}

async function generateCategoryAnalysisReport(dateFilter: any) {
  const categoryStats = await db.bookCategory.groupBy({
    by: ['categoryId'],
    _count: {
      _all: true
    },
    _sum: {
      book: {
        price: true
      }
    },
    where: {
      book: {
        isActive: true,
        inventory: {
          ...dateFilter
        }
      }
    },
    include: {
      category: true
    }
  });

  const processedCategories = await Promise.all(
    categoryStats.map(async (stat) => {
      const inventoryInfo = await db.inventory.aggregate({
        _sum: {
          quantity: true,
          reserved: true
        },
        where: {
          book: {
            categories: {
              some: {
                categoryId: stat.categoryId
              }
            },
            isActive: true
          },
          ...dateFilter
        }
      });

      return {
        categoryId: stat.categoryId,
        categoryName: stat.category.name,
        bookCount: stat._count._all,
        totalValue: stat._sum.book?.price || 0,
        totalStock: inventoryInfo._sum.quantity || 0,
        totalReserved: inventoryInfo._sum.reserved || 0,
        availableStock: (inventoryInfo._sum.quantity || 0) - (inventoryInfo._sum.reserved || 0),
        averagePricePerBook: stat._count._all > 0 ? 
          Math.round((stat._sum.book?.price || 0) / stat._count._all) : 0
      };
    })
  );

  // Sort by total value descending
  processedCategories.sort((a, b) => b.totalValue - a.totalValue);

  const totalValueAll = processedCategories.reduce((sum, cat) => sum + cat.totalValue, 0);
  const totalStockAll = processedCategories.reduce((sum, cat) => sum + cat.totalStock, 0);

  return NextResponse.json({
    type: 'category_analysis',
    data: {
      categories: processedCategories,
      summary: {
        totalCategories: processedCategories.length,
        totalValueAll,
        totalStockAll,
        topCategoryByValue: processedCategories[0]?.categoryName || 'N/A',
        topCategoryByStock: processedCategories.reduce((max, cat) => 
          cat.totalStock > max.totalStock ? cat : max, processedCategories[0]
        )?.categoryName || 'N/A'
      }
    },
    generatedAt: new Date()
  });
}