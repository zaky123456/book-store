"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  CheckCircle, 
  BookOpen, 
  ArrowLeft,
  Truck,
  CreditCard,
  Package,
  Home,
  Phone,
  Mail,
  Download,
  Copy
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

interface OrderItem {
  id: string;
  bookId: string;
  quantity: number;
  price: number;
  book: {
    title: string;
    author: string;
    coverImage?: string;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  subtotal: number;
  discount: number;
  shippingCost: number;
  totalAmount: number;
  createdAt: string;
  estimatedDelivery: string;
  items: OrderItem[];
  shippingAddress: {
    recipient: string;
    phone: string;
    address: string;
    city: string;
    province: string;
    postalCode: string;
  };
}

export default function OrderSuccessPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("order");
  const [order, setOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (orderNumber) {
      // In real app, fetch order details from API
      // Mock data for demonstration
      const mockOrder: Order = {
        id: "order-1",
        orderNumber: orderNumber || "ORD-123456789",
        status: "CONFIRMED",
        paymentStatus: "PAID",
        paymentMethod: "BANK_TRANSFER",
        subtotal: 250000,
        discount: 20000,
        shippingCost: 0,
        totalAmount: 230000,
        createdAt: new Date().toISOString(),
        estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
        items: [
          {
            id: "item-1",
            bookId: "book-1",
            quantity: 2,
            price: 75000,
            book: {
              title: "Laskar Pelangi",
              author: "Penulis A"
            }
          },
          {
            id: "item-2",
            bookId: "book-2",
            quantity: 1,
            price: 100000,
            book: {
              title: "Atomic Habits",
              author: "Penulis D"
            }
          }
        ],
        shippingAddress: {
          recipient: "Budi Santoso",
          phone: "08123456789",
          address: "Jl. Contoh No. 123",
          city: "Jakarta Selatan",
          province: "DKI Jakarta",
          postalCode: "12345"
        }
      };
      setOrder(mockOrder);
    }
  }, [orderNumber]);

  const copyOrderNumber = () => {
    if (order?.orderNumber) {
      navigator.clipboard.writeText(order.orderNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "secondary";
      case "CONFIRMED": return "default";
      case "PROCESSING": return "default";
      case "SHIPPED": return "default";
      case "DELIVERED": return "default";
      case "CANCELLED": return "destructive";
      default: return "secondary";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "secondary";
      case "PAID": return "default";
      case "FAILED": return "destructive";
      case "CANCELLED": return "destructive";
      case "REFUNDED": return "secondary";
      default: return "secondary";
    }
  };

  if (!order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <Package className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Memuat detail pesanan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-4">
              <Link href="/" className="flex items-center space-x-2">
                <BookOpen className="h-8 w-8 text-primary" />
                <span className="text-xl font-bold">TokoBukuKu</span>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Message */}
        <div className="text-center mb-8">
          <CheckCircle className="h-20 w-20 text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold mb-2">Pesanan Berhasil!</h1>
          <p className="text-muted-foreground text-lg">
            Terima kasih telah berbelanja di TokoBukuKu
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Informasi Pesanan</span>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">No. Pesanan:</span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-semibold">{order.orderNumber}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={copyOrderNumber}
                        className="h-6 w-6"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Status Pesanan</span>
                      <Badge variant={getStatusColor(order.status)}>
                        {order.status}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Status Pembayaran</span>
                      <Badge variant={getPaymentStatusColor(order.paymentStatus)}>
                        {order.paymentStatus}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Metode Pembayaran</span>
                      <span className="text-sm font-medium">
                        {order.paymentMethod.replace("_", " ")}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Tanggal Pemesanan</span>
                      <span className="text-sm">
                        {new Date(order.createdAt).toLocaleDateString("id-ID")}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Estimasi Pengiriman</span>
                      <span className="text-sm">
                        {new Date(order.estimatedDelivery).toLocaleDateString("id-ID")}
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle>Item Pesanan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex items-center gap-4 p-4 border rounded-lg">
                      <div className="aspect-[3/4] bg-muted rounded flex items-center justify-center w-16 flex-shrink-0">
                        <BookOpen className="h-8 w-8 text-muted-foreground" />
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold">{item.book.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.book.author}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-sm text-muted-foreground">
                            {item.quantity} × Rp {item.price.toLocaleString("id-ID")}
                          </span>
                          <span className="font-medium">
                            Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Alamat Pengiriman
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Home className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">{order.shippingAddress.recipient}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{order.shippingAddress.phone}</span>
                  </div>
                  <p className="text-sm">{order.shippingAddress.address}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.postalCode}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="space-y-6">
            {/* Payment Summary */}
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Ringkasan Pembayaran
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal</span>
                    <span>Rp {order.subtotal.toLocaleString("id-ID")}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Diskon</span>
                      <span>-Rp {order.discount.toLocaleString("id-ID")}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span>Biaya Pengiriman</span>
                    <span>
                      {order.shippingCost === 0 
                        ? "Gratis" 
                        : `Rp ${order.shippingCost.toLocaleString("id-ID")}`
                      }
                    </span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">Rp {order.totalAmount.toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button className="w-full" variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    Download Invoice
                  </Button>
                  
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-green-800">
                      <CheckCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">Pembayaran Berhasil</span>
                    </div>
                    <p className="text-xs text-green-700 mt-1">
                      Pesanan Anda sedang diproses dan akan segera dikirim
                    </p>
                  </div>

                  <Link href="/">
                    <Button className="w-full">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Lanjut Belanja
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>

            {/* What's Next */}
            <Card>
              <CardHeader>
                <CardTitle>Apa Selanjutnya?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-semibold">
                    1
                  </div>
                  <div>
                    <p className="font-medium text-sm">Konfirmasi Pesanan</p>
                    <p className="text-xs text-muted-foreground">
                      Pesanan Anda telah dikonfirmasi dan sedang diproses
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs font-semibold">
                    2
                  </div>
                  <div>
                    <p className="font-medium text-sm">Pengemasan</p>
                    <p className="text-xs text-muted-foreground">
                      Produk sedang dikemas dengan hati-hati
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs font-semibold">
                    3
                  </div>
                  <div>
                    <p className="font-medium text-sm">Pengiriman</p>
                    <p className="text-xs text-muted-foreground">
                      Pesanan akan dikirim ke alamat Anda
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-muted text-muted-foreground rounded-full flex items-center justify-center text-xs font-semibold">
                    4
                  </div>
                  <div>
                    <p className="font-medium text-sm">Diterima</p>
                    <p className="text-xs text-muted-foreground">
                      Pesanan sampai di tujuan dengan selamat
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact Support */}
            <Card>
              <CardHeader>
                <CardTitle>Butuh Bantuan?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <span>0812-3456-7890</span>
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>support@tokobukuku.com</span>
                </div>
                <Button variant="outline" className="w-full">
                  Hubungi Customer Service
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}