"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  ShoppingCart, 
  BookOpen, 
  ArrowLeft,
  CreditCard,
  Truck,
  Shield,
  MapPin,
  Phone,
  User,
  Building,
  Mail,
  Lock,
  Calendar
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { useToast } from "@/hooks/use-toast";

interface Address {
  id: string;
  label: string;
  recipient: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  isDefault: boolean;
}

interface PaymentMethod {
  id: string;
  name: string;
  description: string;
  icon: string;
  fee: number;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { toast } = useToast();
  const {
    items,
    isLoading,
    fetchCart,
    getTotalItems,
    getTotalPrice,
    getCartTotal,
    clearCart
  } = useCartStore();

  const [userId] = useState("user-1"); // Mock user ID
  const [selectedAddress, setSelectedAddress] = useState<string>("");
  const [selectedPayment, setSelectedPayment] = useState<string>("");
  const [shippingMethod, setShippingMethod] = useState<string>("regular");
  const [notes, setNotes] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState(false);

  // Form states
  const [newAddress, setNewAddress] = useState({
    label: "",
    recipient: "",
    phone: "",
    address: "",
    city: "",
    province: "",
    postalCode: "",
    isDefault: false
  });

  // Mock data
  const addresses: Address[] = [
    {
      id: "1",
      label: "Rumah",
      recipient: "Budi Santoso",
      phone: "08123456789",
      address: "Jl. Contoh No. 123",
      city: "Jakarta Selatan",
      province: "DKI Jakarta",
      postalCode: "12345",
      isDefault: true
    }
  ];

  const paymentMethods: PaymentMethod[] = [
    {
      id: "bank_transfer",
      name: "Transfer Bank",
      description: "Transfer melalui ATM, Internet Banking, atau Mobile Banking",
      icon: "🏦",
      fee: 0
    },
    {
      id: "credit_card",
      name: "Kartu Kredit",
      description: "Pembayaran aman dengan Visa, Mastercard, atau JCB",
      icon: "💳",
      fee: 3000
    },
    {
      id: "e_wallet",
      name: "E-Wallet",
      description: "GoPay, OVO, Dana, LinkAja, ShopeePay",
      icon: "📱",
      fee: 1000
    },
    {
      id: "cod",
      name: "COD (Bayar di Tempat)",
      description: "Bayar saat barang sampai",
      icon: "💰",
      fee: 5000
    }
  ];

  const shippingOptions = [
    { id: "regular", name: "Reguler", price: 0, estimated: "2-3 hari" },
    { id: "express", name: "Express", price: 15000, estimated: "1-2 hari" },
    { id: "same_day", name: "Same Day", price: 30000, estimated: "Hari ini" }
  ];

  useEffect(() => {
    console.log('Checkout page - fetching cart for user:', userId);
    fetchCart(userId);
  }, [fetchCart, userId]);

  useEffect(() => {
    console.log('Checkout page - cart items updated:', items);
    console.log('Checkout page - cart total:', getCartTotal());
  }, [items, getCartTotal]);

  useEffect(() => {
    if (addresses.length > 0) {
      const defaultAddr = addresses.find(addr => addr.isDefault);
      setSelectedAddress(defaultAddr?.id || addresses[0].id);
    }
  }, [addresses]);

  const { subtotal, discount, total } = getCartTotal();
  const selectedShipping = shippingOptions.find(opt => opt.id === shippingMethod);
  const selectedPaymentMethod = paymentMethods.find(method => method.id === selectedPayment);
  const grandTotal = total + (selectedShipping?.price || 0) + (selectedPaymentMethod?.fee || 0);

  const handleAddAddress = () => {
    if (!newAddress.recipient || !newAddress.phone || !newAddress.address) {
      toast({
        title: "Error",
        description: "Silakan lengkapi semua field yang wajib diisi",
        variant: "destructive",
      });
      return;
    }

    // In real app, this would save to database
    toast({
      title: "Berhasil",
      description: "Alamat baru berhasil ditambahkan",
    });
    
    // Reset form
    setNewAddress({
      label: "",
      recipient: "",
      phone: "",
      address: "",
      city: "",
      province: "",
      postalCode: "",
      isDefault: false
    });
  };

  const handleCheckout = async () => {
    if (!selectedAddress || !selectedPayment) {
      toast({
        title: "Error",
        description: "Silakan pilih alamat pengiriman dan metode pembayaran",
        variant: "destructive",
      });
      return;
    }

    if (items.length === 0) {
      toast({
        title: "Error",
        description: "Keranjang belanja kosong",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Simulate API call to create order
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Generate order number
      const orderNumber = `ORD-${Date.now()}`;

      // In real app, this would:
      // 1. Create order in database
      // 2. Process payment
      // 3. Update inventory
      // 4. Clear cart

      toast({
        title: "Pesanan Berhasil",
        description: `Pesanan Anda ${orderNumber} telah dibuat`,
      });

      // Clear cart and redirect to success page
      clearCart();
      router.push(`/order-success?order=${orderNumber}`);
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal memproses pesanan. Silakan coba lagi",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Memuat checkout...</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="text-center py-12">
            <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Keranjang Belanja Kosong</h3>
            <p className="text-muted-foreground mb-4">
              Silakan tambahkan item ke keranjang terlebih dahulu
            </p>
            <Link href="/">
              <Button>Mulai Belanja</Button>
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
              <Link href="/cart" className="hover:text-foreground">
                Keranjang
              </Link>
              <span>/</span>
              <span className="text-foreground">Checkout</span>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Checkout Form */}
          <div className="flex-1 space-y-6">
            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  Alamat Pengiriman
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Existing Addresses */}
                <div className="space-y-3">
                  {addresses.map((address) => (
                    <div
                      key={address.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedAddress === address.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => setSelectedAddress(address.id)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium">{address.label}</span>
                            {address.isDefault && (
                              <Badge variant="secondary" className="text-xs">
                                Utama
                              </Badge>
                            )}
                          </div>
                          <p className="font-medium">{address.recipient}</p>
                          <p className="text-sm text-muted-foreground">{address.phone}</p>
                          <p className="text-sm">{address.address}</p>
                          <p className="text-sm text-muted-foreground">
                            {address.city}, {address.province} {address.postalCode}
                          </p>
                        </div>
                        <div className="ml-4">
                          <div className={`w-4 h-4 rounded-full border-2 ${
                            selectedAddress === address.id
                              ? "border-primary bg-primary"
                              : "border-border"
                          }`}>
                            {selectedAddress === address.id && (
                              <div className="w-2 h-2 bg-background rounded-full m-0.5"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add New Address */}
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">Tambah Alamat Baru</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="label">Label Alamat</Label>
                      <Input
                        id="label"
                        placeholder="Rumah, Kantor, dll"
                        value={newAddress.label}
                        onChange={(e) => setNewAddress({...newAddress, label: e.target.value})}
                      />
                    </div>
                    <div>
                      <Label htmlFor="recipient">Nama Penerima *</Label>
                      <Input
                        id="recipient"
                        placeholder="Nama lengkap"
                        value={newAddress.recipient}
                        onChange={(e) => setNewAddress({...newAddress, recipient: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Nomor Telepon *</Label>
                      <Input
                        id="phone"
                        placeholder="08xx"
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="postalCode">Kode Pos</Label>
                      <Input
                        id="postalCode"
                        placeholder="12345"
                        value={newAddress.postalCode}
                        onChange={(e) => setNewAddress({...newAddress, postalCode: e.target.value})}
                      />
                    </div>
                    <div className="md:col-span-2">
                      <Label htmlFor="address">Alamat Lengkap *</Label>
                      <Textarea
                        id="address"
                        placeholder="Jalan, gedung, nomor rumah, dll"
                        value={newAddress.address}
                        onChange={(e) => setNewAddress({...newAddress, address: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="city">Kota *</Label>
                      <Input
                        id="city"
                        placeholder="Nama kota"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="province">Provinsi *</Label>
                      <Input
                        id="province"
                        placeholder="Nama provinsi"
                        value={newAddress.province}
                        onChange={(e) => setNewAddress({...newAddress, province: e.target.value})}
                        required
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-3">
                    <Checkbox
                      id="isDefault"
                      checked={newAddress.isDefault}
                      onCheckedChange={(checked) => 
                        setNewAddress({...newAddress, isDefault: checked as boolean})
                      }
                    />
                    <Label htmlFor="isDefault" className="text-sm">
                      Jadikan alamat utama
                    </Label>
                  </div>
                  <Button 
                    variant="outline" 
                    className="mt-3"
                    onClick={handleAddAddress}
                  >
                    Tambah Alamat
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Shipping Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Truck className="h-5 w-5" />
                  Metode Pengiriman
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {shippingOptions.map((option) => (
                    <div
                      key={option.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        shippingMethod === option.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => setShippingMethod(option.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{option.name}</span>
                            {option.price === 0 && (
                              <Badge variant="secondary" className="text-xs">
                                Gratis
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Estimasi: {option.estimated}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-medium">
                            {option.price === 0 ? "Gratis" : `Rp ${option.price.toLocaleString("id-ID")}`}
                          </span>
                          <div className={`w-4 h-4 rounded-full border-2 mt-2 ml-auto ${
                            shippingMethod === option.id
                              ? "border-primary bg-primary"
                              : "border-border"
                          }`}>
                            {shippingMethod === option.id && (
                              <div className="w-2 h-2 bg-background rounded-full m-0.5"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  Metode Pembayaran
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {paymentMethods.map((method) => (
                    <div
                      key={method.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedPayment === method.id
                          ? "border-primary bg-primary/5"
                          : "border-border hover:border-primary/50"
                      }`}
                      onClick={() => setSelectedPayment(method.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{method.icon}</span>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{method.name}</span>
                              {method.fee === 0 && (
                                <Badge variant="secondary" className="text-xs">
                                  Gratis biaya
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {method.description}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          {method.fee > 0 && (
                            <span className="text-sm text-muted-foreground">
                              +Rp {method.fee.toLocaleString("id-ID")}
                            </span>
                          )}
                          <div className={`w-4 h-4 rounded-full border-2 mt-2 ml-auto ${
                            selectedPayment === method.id
                              ? "border-primary bg-primary"
                              : "border-border"
                          }`}>
                            {selectedPayment === method.id && (
                              <div className="w-2 h-2 bg-background rounded-full m-0.5"></div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Order Notes */}
            <Card>
              <CardHeader>
                <CardTitle>Catatan Pesanan</CardTitle>
              </CardHeader>
              <CardContent>
                <Textarea
                  placeholder="Tambahkan catatan untuk pesanan Anda (opsional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </CardContent>
            </Card>
          </div>

          {/* Order Summary */}
          <div className="lg:w-96">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Ringkasan Pesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Order Items */}
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {items.map((item) => (
                    <div key={item.id} className="flex items-center gap-3">
                      <div className="aspect-[3/4] bg-muted rounded flex items-center justify-center w-12 flex-shrink-0">
                        <BookOpen className="h-6 w-6 text-muted-foreground" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{item.book.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.quantity} × Rp {item.price.toLocaleString("id-ID")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal ({getTotalItems()} item)</span>
                    <span>Rp {subtotal.toLocaleString("id-ID")}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-sm text-green-600">
                      <span>Diskon</span>
                      <span>-Rp {discount.toLocaleString("id-ID")}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span>Biaya Pengiriman</span>
                    <span>
                      {selectedShipping?.price === 0 
                        ? "Gratis" 
                        : `Rp ${selectedShipping?.price.toLocaleString("id-ID")}`
                      }
                    </span>
                  </div>
                  {selectedPaymentMethod?.fee && selectedPaymentMethod.fee > 0 && (
                    <div className="flex justify-between text-sm">
                      <span>Biaya Admin</span>
                      <span>Rp {selectedPaymentMethod.fee.toLocaleString("id-ID")}</span>
                    </div>
                  )}
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">Rp {grandTotal.toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={handleCheckout}
                    disabled={isProcessing || !selectedAddress || !selectedPayment}
                  >
                    {isProcessing ? (
                      <>
                        <Calendar className="h-4 w-4 mr-2 animate-spin" />
                        Memproses...
                      </>
                    ) : (
                      <>
                        <Lock className="h-4 w-4 mr-2" />
                        Bayar Sekarang
                      </>
                    )}
                  </Button>

                  <div className="bg-muted/50 p-3 rounded-lg space-y-2">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Shield className="h-4 w-4" />
                      <span>Pembayaran aman dan terenkripsi</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Truck className="h-4 w-4" />
                      <span>Garansi pengiriman sampai tujuan</span>
                    </div>
                  </div>

                  <Link href="/cart">
                    <Button variant="ghost" className="w-full">
                      <ArrowLeft className="h-4 w-4 mr-2" />
                      Kembali ke Keranjang
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}