"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  CreditCard, 
  BookOpen, 
  ArrowLeft,
  CheckCircle,
  Clock,
  AlertCircle,
  Copy,
  Smartphone,
  Building,
  Truck,
  Shield
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

interface PaymentDetails {
  id: string;
  orderId: string;
  amount: number;
  method: string;
  status: string;
  paymentUrl?: string;
  expiresAt: string;
  details: any;
}

interface Order {
  id: string;
  orderNumber: string;
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    book: {
      title: string;
      author: string;
    };
  }>;
  shippingAddress: {
    recipient: string;
    phone: string;
    address: string;
    city: string;
    province: string;
    postalCode: string;
  };
}

export default function PaymentPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  
  const paymentId = searchParams.get("payment_id");
  const orderId = searchParams.get("order_id");
  const [payment, setPayment] = useState<PaymentDetails | null>(null);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState("");

  useEffect(() => {
    if (paymentId) {
      fetchPaymentDetails();
    }
  }, [paymentId]);

  useEffect(() => {
    if (payment?.expiresAt) {
      const interval = setInterval(() => {
        const now = new Date();
        const expiry = new Date(payment.expiresAt);
        const diff = expiry.getTime() - now.getTime();
        
        if (diff <= 0) {
          clearInterval(interval);
          setCountdown("Expired");
        } else {
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          const seconds = Math.floor((diff % (1000 * 60)) / 1000);
          setCountdown(`${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        }
      }, 1000);

      return () => clearInterval(interval);
    }
  }, [payment?.expiresAt]);

  const fetchPaymentDetails = async () => {
    try {
      setLoading(true);
      
      // In real app, fetch from API
      // Mock data for demonstration
      const mockPayment: PaymentDetails = {
        id: paymentId || "pay-1",
        orderId: orderId || "order-1",
        amount: 230000,
        method: "BANK_TRANSFER",
        status: "PENDING",
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        details: {
          virtualAccount: "VA8806081234567890",
          bankName: "Bank Central Asia (BCA)",
          accountName: "TokoBukuKu"
        }
      };

      const mockOrder: Order = {
        id: orderId || "order-1",
        orderNumber: "ORD-123456789",
        items: [
          {
            id: "item-1",
            quantity: 2,
            price: 75000,
            book: {
              title: "Laskar Pelangi",
              author: "Penulis A"
            }
          },
          {
            id: "item-2",
            quantity: 1,
            price: 80000,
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

      setPayment(mockPayment);
      setOrder(mockOrder);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch payment details",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const copyVirtualAccount = () => {
    if (payment?.details?.virtualAccount) {
      navigator.clipboard.writeText(payment.details.virtualAccount);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const simulatePayment = async () => {
    if (!payment) return;

    try {
      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Update payment status
      setPayment(prev => prev ? { ...prev, status: 'PAID' } : null);

      toast({
        title: "Pembayaran Berhasil",
        description: "Pembayaran Anda telah dikonfirmasi",
      });

      // Redirect to success page
      setTimeout(() => {
        router.push(`/order-success?order=${order?.orderNumber}`);
      }, 2000);

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to process payment",
        variant: "destructive",
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "PENDING": return "secondary";
      case "PAID": return "default";
      case "FAILED": return "destructive";
      case "CANCELLED": return "destructive";
      default: return "secondary";
    }
  };

  const renderPaymentInstructions = () => {
    if (!payment) return null;

    switch (payment.method) {
      case "BANK_TRANSFER":
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                Instruksi Transfer Bank
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Nomor Virtual Account</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={copyVirtualAccount}
                    className="h-8 px-2"
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    {copied ? "Copied!" : "Copy"}
                  </Button>
                </div>
                <div className="text-2xl font-mono font-bold text-primary">
                  {payment.details.virtualAccount}
                </div>
                <div className="text-sm text-muted-foreground mt-1">
                  a/n {payment.details.accountName}
                </div>
              </div>
              
              <div className="space-y-2 text-sm">
                <p><strong>1.</strong> Transfer ke nomor Virtual Account di atas</p>
                <p><strong>2.</strong> Masukkan jumlah pembayaran: <span className="font-bold">Rp {payment.amount.toLocaleString("id-ID")}</span></p>
                <p><strong>3.</strong> Pembayaran akan diproses secara otomatis</p>
                <p><strong>4.</strong> Simpan bukti transfer untuk keperluan verifikasi</p>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-center gap-2 text-yellow-800">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm font-medium">Batas Waktu Pembayaran</span>
                </div>
                <p className="text-xs text-yellow-700 mt-1">
                  Selesaikan pembayaran dalam: {countdown}
                </p>
              </div>

              <Button 
                className="w-full" 
                onClick={simulatePayment}
                disabled={payment.status === 'PAID'}
              >
                {payment.status === 'PAID' ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Pembayaran Berhasil
                  </>
                ) : (
                  "Simulasi Pembayaran"
                )}
              </Button>
            </CardContent>
          </Card>
        );

      case "CREDIT_CARD":
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Pembayaran Kartu Kredit
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="cardNumber">Nomor Kartu</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label htmlFor="expiry">Masa Berlaku</Label>
                    <Input id="expiry" placeholder="MM/YY" />
                  </div>
                  <div>
                    <Label htmlFor="cvv">CVV</Label>
                    <Input id="cvv" placeholder="123" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="cardName">Nama Pemegang Kartu</Label>
                  <Input id="cardName" placeholder="Budi Santoso" />
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <div className="flex items-center gap-2 text-blue-800">
                  <Shield className="h-4 w-4" />
                  <span className="text-sm font-medium">Keamanan Terjamin</span>
                </div>
                <p className="text-xs text-blue-700 mt-1">
                  Pembayaran Anda dienkripsi dan aman
                </p>
              </div>

              <Button 
                className="w-full" 
                onClick={simulatePayment}
                disabled={payment.status === 'PAID'}
              >
                {payment.status === 'PAID' ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Pembayaran Berhasil
                  </>
                ) : (
                  "Bayar Sekarang"
                )}
              </Button>
            </CardContent>
          </Card>
        );

      case "E_WALLET":
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                Pembayaran E-Wallet
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {['GoPay', 'OVO', 'Dana', 'LinkAja', 'ShopeePay'].map((wallet) => (
                  <Button
                    key={wallet}
                    variant="outline"
                    className="h-20 flex-col"
                    onClick={() => {
                      toast({
                        title: "Memproses...",
                        description: `Mengalihkan ke ${wallet}`,
                      });
                      setTimeout(simulatePayment, 1500);
                    }}
                  >
                    <span className="text-lg mb-1">{wallet === 'GoPay' ? 'G' : wallet[0]}</span>
                    <span className="text-xs">{wallet}</span>
                  </Button>
                ))}
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <div className="flex items-center gap-2 text-green-800">
                  <Truck className="h-4 w-4" />
                  <span className="text-sm font-medium">Promo Gratis Ongkir</span>
                </div>
                <p className="text-xs text-green-700 mt-1">
                  Dapatkan gratis ongkir untuk pembayaran dengan e-wallet
                </p>
              </div>

              <Button 
                className="w-full" 
                onClick={simulatePayment}
                disabled={payment.status === 'PAID'}
              >
                {payment.status === 'PAID' ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Pembayaran Berhasil
                  </>
                ) : (
                  "Lanjutkan Pembayaran"
                )}
              </Button>
            </CardContent>
          </Card>
        );

      case "COD":
        return (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Truck className="h-5 w-5" />
                Cash on Delivery (COD)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-4 rounded-lg">
                <p className="text-sm">
                  Bayar pesanan Anda saat barang sampai di alamat tujuan. 
                  Siapkan uang pas sesuai dengan total pembayaran.
                </p>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Aman dan terpercaya</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Bayar setelah barang diterima</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>Bisa cek barang sebelum bayar</span>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <div className="flex items-center gap-2 text-yellow-800">
                  <AlertCircle className="h-4 w-4" />
                  <span className="text-sm font-medium">Catatan</span>
                </div>
                <p className="text-xs text-yellow-700 mt-1">
                  Pastikan ada orang di rumah saat pengiriman untuk menerima paket
                </p>
              </div>

              <Button 
                className="w-full" 
                onClick={simulatePayment}
                disabled={payment.status === 'PAID'}
              >
                {payment.status === 'PAID' ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Pesanan Dikonfirmasi
                  </>
                ) : (
                  "Konfirmasi Pesanan COD"
                )}
              </Button>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <CreditCard className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Memuat detail pembayaran...</p>
        </div>
      </div>
    );
  }

  if (!payment || !order) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-12">
            <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Payment Not Found</h3>
            <p className="text-muted-foreground mb-4">
              Payment details not found or expired
            </p>
            <Link href="/cart">
              <Button>Kembali ke Keranjang</Button>
            </Link>
          </CardContent>
        </Card>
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

            {/* Breadcrumb */}
            <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground">
                Beranda
              </Link>
              <span>/</span>
              <Link href="/checkout" className="hover:text-foreground">
                Checkout
              </Link>
              <span>/</span>
              <span className="text-foreground">Pembayaran</span>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Payment Form */}
          <div className="flex-1 space-y-6">
            {/* Payment Status */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h1 className="text-2xl font-bold mb-2">Pembayaran Pesanan</h1>
                    <p className="text-muted-foreground">
                      Order ID: {order.orderNumber}
                    </p>
                  </div>
                  <Badge variant={getStatusColor(payment.status)}>
                    {payment.status}
                  </Badge>
                </div>
              </CardContent>
            </Card>

            {/* Payment Instructions */}
            {renderPaymentInstructions()}

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle>Ringkasan Pesanan</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {order.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm">
                      <span>{item.quantity}x {item.book.title}</span>
                      <span>Rp {(item.price * item.quantity).toLocaleString("id-ID")}</span>
                    </div>
                  ))}
                  <div className="border-t pt-3 space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>Rp {payment.amount.toLocaleString("id-ID")}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">Rp {payment.amount.toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Order Details */}
          <div className="lg:w-96">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Detail Pesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Items */}
                <div>
                  <h4 className="font-medium mb-2">Item Pesanan</h4>
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-3 text-sm">
                        <div className="aspect-[3/4] bg-muted rounded flex items-center justify-center w-8 flex-shrink-0">
                          <BookOpen className="h-4 w-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{item.book.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {item.quantity} × Rp {item.price.toLocaleString("id-ID")}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Address */}
                <div>
                  <h4 className="font-medium mb-2">Alamat Pengiriman</h4>
                  <div className="text-sm space-y-1">
                    <p className="font-medium">{order.shippingAddress.recipient}</p>
                    <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
                    <p>{order.shippingAddress.address}</p>
                    <p className="text-muted-foreground">
                      {order.shippingAddress.city}, {order.shippingAddress.province} {order.shippingAddress.postalCode}
                    </p>
                  </div>
                </div>

                {/* Support */}
                <div className="bg-muted/50 p-3 rounded-lg">
                  <h4 className="font-medium text-sm mb-2">Butuh Bantuan?</h4>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p>📞 0812-3456-7890</p>
                    <p>📧 support@tokobukuku.com</p>
                    <p>💬 Live Chat tersedia 24/7</p>
                  </div>
                </div>

                <Link href="/cart">
                  <Button variant="outline" className="w-full">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Kembali ke Keranjang
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}