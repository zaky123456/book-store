import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const paymentId = params.id;
    const body = await request.json();
    const { status, transactionId, paidAt } = body;

    // Get payment record
    const payment = await db.payment.findUnique({
      where: { id: paymentId },
      include: {
        order: true
      }
    });

    if (!payment) {
      return NextResponse.json(
        { error: 'Payment not found' },
        { status: 404 }
      );
    }

    // Update payment status
    const updatedPayment = await db.payment.update({
      where: { id: paymentId },
      data: {
        status: status,
        transactionId: transactionId || payment.transactionId,
        paidAt: paidAt ? new Date(paidAt) : null
      }
    });

    // Update order status based on payment status
    let orderStatus = payment.order.status;
    let orderPaymentStatus = status;

    if (status === 'PAID') {
      orderStatus = 'CONFIRMED';
      orderPaymentStatus = 'PAID';
      
      // Update inventory - reduce stock for ordered items
      const orderItems = await db.orderItem.findMany({
        where: { orderId: payment.orderId },
        include: { book: true }
      });

      for (const item of orderItems) {
        await db.inventory.update({
          where: { bookId: item.bookId },
          data: {
            quantity: {
              decrement: item.quantity
            },
            reserved: {
              decrement: item.quantity
            }
          }
        });
      }
    } else if (status === 'FAILED' || status === 'CANCELLED') {
      orderPaymentStatus = status;
      
      // Release reserved inventory
      const orderItems = await db.orderItem.findMany({
        where: { orderId: payment.orderId },
        include: { book: true }
      });

      for (const item of orderItems) {
        await db.inventory.update({
          where: { bookId: item.bookId },
          data: {
            reserved: {
              decrement: item.quantity
            }
          }
        });
      }
    }

    // Update order
    await db.order.update({
      where: { id: payment.orderId },
      data: {
        status: orderStatus,
        paymentStatus: orderPaymentStatus,
        paidAt: status === 'PAID' ? new Date() : null
      }
    });

    return NextResponse.json({
      payment: updatedPayment,
      message: 'Payment status updated successfully'
    });

  } catch (error) {
    console.error('Error updating payment status:', error);
    return NextResponse.json(
      { error: 'Failed to update payment status' },
      { status: 500 }
    );
  }
}

// Webhook handler for payment gateways
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const paymentId = params.id;
    const signature = request.headers.get('x-signature');
    
    // Verify webhook signature (in real implementation)
    // This is a simplified version
    if (!signature) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { event, data } = body;

    // Handle different webhook events
    switch (event) {
      case 'payment.success':
        await handlePaymentSuccess(paymentId, data);
        break;
      case 'payment.failed':
        await handlePaymentFailed(paymentId, data);
        break;
      case 'payment.expired':
        await handlePaymentExpired(paymentId, data);
        break;
      default:
        return NextResponse.json(
          { error: 'Unknown event type' },
          { status: 400 }
        );
    }

    return NextResponse.json({ message: 'Webhook processed successfully' });

  } catch (error) {
    console.error('Error processing webhook:', error);
    return NextResponse.json(
      { error: 'Failed to process webhook' },
      { status: 500 }
    );
  }
}

async function handlePaymentSuccess(paymentId: string, data: any) {
  await db.payment.update({
    where: { id: paymentId },
    data: {
      status: 'PAID',
      transactionId: data.transactionId,
      paidAt: new Date()
    }
  });

  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: { order: true }
  });

  if (payment) {
    // Update order status
    await db.order.update({
      where: { id: payment.orderId },
      data: {
        status: 'CONFIRMED',
        paymentStatus: 'PAID',
        paidAt: new Date()
      }
    });

    // Update inventory
    const orderItems = await db.orderItem.findMany({
      where: { orderId: payment.orderId },
      include: { book: true }
    });

    for (const item of orderItems) {
      await db.inventory.update({
        where: { bookId: item.bookId },
        data: {
          quantity: {
            decrement: item.quantity
          },
          reserved: {
            decrement: item.quantity
          }
        }
      });
    }
  }
}

async function handlePaymentFailed(paymentId: string, data: any) {
  await db.payment.update({
    where: { id: paymentId },
    data: {
      status: 'FAILED'
    }
  });

  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: { order: true }
  });

  if (payment) {
    // Update order status
    await db.order.update({
      where: { id: payment.orderId },
      data: {
        paymentStatus: 'FAILED'
      }
    });

    // Release reserved inventory
    const orderItems = await db.orderItem.findMany({
      where: { orderId: payment.orderId },
      include: { book: true }
    });

    for (const item of orderItems) {
      await db.inventory.update({
        where: { bookId: item.bookId },
        data: {
          reserved: {
            decrement: item.quantity
          }
        }
      });
    }
  }
}

async function handlePaymentExpired(paymentId: string, data: any) {
  await db.payment.update({
    where: { id: paymentId },
    data: {
      status: 'CANCELLED'
    }
  });

  const payment = await db.payment.findUnique({
    where: { id: paymentId },
    include: { order: true }
  });

  if (payment) {
    // Update order status
    await db.order.update({
      where: { id: payment.orderId },
      data: {
        paymentStatus: 'CANCELLED',
        cancelledAt: new Date()
      }
    });

    // Release reserved inventory
    const orderItems = await db.orderItem.findMany({
      where: { orderId: payment.orderId },
      include: { book: true }
    });

    for (const item of orderItems) {
      await db.inventory.update({
        where: { bookId: item.bookId },
        data: {
          reserved: {
            decrement: item.quantity
          }
        }
      });
    }
  }
}