"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  ShoppingCart, 
  BookOpen, 
  Minus, 
  Plus, 
  Trash2, 
  ArrowLeft,
  CreditCard,
  Truck
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { useToast } from "@/hooks/use-toast";

export default function CartPage() {
  const router = useRouter();
  const { toast } = useToast();
  const {
    items,
    isLoading,
    error,
    fetchCart,
    updateCartItem,
    removeFromCart,
    getTotalItems,
    getTotalPrice,
    getCartTotal
  } = useCartStore();

  const [userId] = useState("user-1"); // Mock user ID - in real app this would come from auth

  useEffect(() => {
    fetchCart(userId);
  }, [fetchCart, userId]);

  const handleUpdateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    try {
      await updateCartItem(itemId, newQuantity);
      toast({
        title: "Berhasil",
        description: "Jumlah item diperbarui",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Gagal memperbarui jumlah",
        variant: "destructive",
      });
    }
  };

  const handleRemoveItem = async (itemId: string) => {
    try {
      await removeFromCart(itemId);
      toast({
        title: "Berhasil",
        description: "Item dihapus dari keranjang",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Gagal menghapus item",
        variant: "destructive",
      });
    }
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      toast({
        title: "Keranjang Kosong",
        description: "Silakan tambahkan item ke keranjang terlebih dahulu",
        variant: "destructive",
      });
      return;
    }
    router.push("/checkout");
  };

  const { subtotal, discount, total } = getCartTotal();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Memuat keranjang...</p>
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

            {/* Breadcrumb */}
            <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
              <Link href="/" className="hover:text-foreground">
                Beranda
              </Link>
              <span>/</span>
              <span className="text-foreground">Keranjang</span>
            </nav>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Cart Items */}
          <div className="flex-1">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold">Keranjang Belanja</h1>
                <p className="text-muted-foreground">
                  {getTotalItems()} item dalam keranjang Anda
                </p>
              </div>
              <Link href="/">
                <Button variant="outline">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Lanjut Belanja
                </Button>
              </Link>
            </div>

            {error && (
              <Card className="mb-6 border-red-200 bg-red-50">
                <CardContent className="p-4">
                  <p className="text-red-800">{error}</p>
                </CardContent>
              </Card>
            )}

            {items.length === 0 ? (
              <Card>
                <CardContent className="text-center py-12">
                  <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Keranjang Belanja Kosong</h3>
                  <p className="text-muted-foreground mb-4">
                    Belum ada item dalam keranjang belanja Anda
                  </p>
                  <Link href="/">
                    <Button>Mulai Belanja</Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {items.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row gap-4">
                        {/* Book Image */}
                        <div className="aspect-[3/4] bg-muted rounded-lg flex items-center justify-center w-32 flex-shrink-0">
                          <BookOpen className="h-12 w-12 text-muted-foreground" />
                        </div>

                        {/* Book Details */}
                        <div className="flex-1 space-y-2">
                          <div className="flex items-start justify-between">
                            <div>
                              <h3 className="font-semibold text-lg">{item.book.title}</h3>
                              <p className="text-muted-foreground">{item.book.author}</p>
                              <p className="text-sm text-muted-foreground">
                                Penerbit: {item.book.publisher}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleRemoveItem(item.id)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="flex items-center border rounded-lg">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                  disabled={item.quantity <= 1}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                                <span className="px-4 py-2 min-w-[60px] text-center">
                                  {item.quantity}
                                </span>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                  disabled={
                                    item.book.inventory 
                                      ? item.quantity >= item.book.inventory.quantity - item.book.inventory.reserved
                                      : false
                                  }
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                              </div>
                              
                              {item.book.inventory && 
                                item.quantity >= item.book.inventory.quantity - item.book.inventory.reserved && (
                                <Badge variant="destructive" className="text-xs">
                                  Stok terbatas
                                </Badge>
                              )}
                            </div>

                            <div className="text-right">
                              <div className="flex items-center gap-2">
                                {item.book.originalPrice && (
                                  <span className="text-sm text-muted-foreground line-through">
                                    Rp {item.book.originalPrice.toLocaleString("id-ID")}
                                  </span>
                                )}
                                <span className="text-lg font-bold">
                                  Rp {item.price.toLocaleString("id-ID")}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                Total: Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Order Summary */}
          <div className="lg:w-96">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>Ringkasan Pesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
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
                    <span className="text-green-600">Gratis</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-semibold text-lg">
                      <span>Total</span>
                      <span className="text-primary">Rp {total.toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <Button 
                    className="w-full" 
                    size="lg"
                    onClick={handleCheckout}
                    disabled={items.length === 0}
                  >
                    <CreditCard className="h-4 w-4 mr-2" />
                    Proses Pembayaran
                  </Button>
                  
                  <div className="bg-muted/50 p-3 rounded-lg">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Truck className="h-4 w-4" />
                      <span>Gratis ongkir untuk pembelian di atas Rp 100.000</span>
                    </div>
                  </div>
                </div>

                {/* Promo Code */}
                <div className="space-y-2">
                  <label className="text-sm font-medium">Kode Promo</label>
                  <div className="flex gap-2">
                    <Input placeholder="Masukkan kode promo" />
                    <Button variant="outline" size="sm">
                      Terapkan
                    </Button>
                  </div>
                </div>

                {/* Security Info */}
                <div className="space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Pembayaran aman dan terenkripsi</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>7 hari pengembalian barang</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Garansi produk original</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}