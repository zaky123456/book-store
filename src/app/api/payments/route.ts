import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { orderId, paymentMethod, amount } = body;

    if (!orderId || !paymentMethod || !amount) {
      return NextResponse.json(
        { error: 'Order ID, payment method, and amount are required' },
        { status: 400 }
      );
    }

    // Get order details
    const order = await db.order.findUnique({
      where: { id: orderId },
      include: {
        user: true,
        items: {
          include: {
            book: true
          }
        }
      }
    });

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      );
    }

    // Check if order is already paid
    if (order.paymentStatus === 'PAID') {
      return NextResponse.json(
        { error: 'Order is already paid' },
        { status: 400 }
      );
    }

    // Generate payment details based on payment method
    let paymentDetails = {};
    let paymentUrl = '';
    let expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours expiry

    switch (paymentMethod) {
      case 'BANK_TRANSFER':
        // Generate virtual account number
        const virtualAccount = `VA${Date.now()}${Math.floor(Math.random() * 1000)}`;
        paymentDetails = {
          virtualAccount,
          bankName: 'Bank Central Asia (BCA)',
          accountName: 'TokoBukuKu',
          amount: amount
        };
        break;

      case 'CREDIT_CARD':
        // Generate payment gateway URL (simulated Stripe)
        paymentUrl = `https://payment-gateway.example.com/pay/${orderId}?method=credit_card&amount=${amount}`;
        paymentDetails = {
          gateway: 'Stripe',
          cardTypes: ['Visa', 'Mastercard', 'JCB']
        };
        break;

      case 'E_WALLET':
        // Generate e-wallet payment URL
        paymentUrl = `https://payment-gateway.example.com/pay/${orderId}?method=e_wallet&amount=${amount}`;
        paymentDetails = {
          availableWallets: ['GoPay', 'OVO', 'Dana', 'LinkAja', 'ShopeePay']
        };
        break;

      case 'COD':
        paymentDetails = {
          paymentType: 'Cash on Delivery',
          instructions: 'Pay when you receive your order'
        };
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid payment method' },
          { status: 400 }
        );
    }

    // Create payment record
    const payment = await db.payment.create({
      data: {
        orderId,
        amount,
        method: paymentMethod,
        transactionId: `TXN${Date.now()}`,
        status: 'PENDING',
        paymentUrl,
        expiresAt,
        metadata: JSON.stringify(paymentDetails)
      }
    });

    // Update order payment status
    await db.order.update({
      where: { id: orderId },
      data: {
        paymentMethod: paymentMethod,
        paymentUrl,
        paymentStatus: 'PENDING'
      }
    });

    return NextResponse.json({
      paymentId: payment.id,
      paymentUrl,
      expiresAt: payment.expiresAt,
      details: paymentDetails,
      message: 'Payment initiated successfully'
    });

  } catch (error) {
    console.error('Error creating payment:', error);
    return NextResponse.json(
      { error: 'Failed to create payment' },
      { status: 500 }
    );
  }
}