"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, ShoppingCart, BookOpen, Star, Heart, Menu } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const router = useRouter();
  const { addToCart, getTotalItems } = useCartStore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [userId] = useState("user-1"); // Mock user ID

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleBuyNow = async (bookId: string, bookTitle: string) => {
    try {
      await addToCart(userId, bookId, 1);
      toast({
        title: "Berhasil",
        description: `"${bookTitle}" ditambahkan ke keranjang`,
      });
      router.push("/checkout");
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal menambahkan ke keranjang. Silakan coba lagi",
        variant: "destructive",
      });
    }
  };

  const totalItems = getTotalItems();

  // Sample book data
  const featuredBooks = [
    {
      id: 1,
      title: "Seni Berpikir Positif",
      author: "Penulis A",
      price: 89000,
      rating: 4.5,
      image: "/api/placeholder/200/300",
      category: "Self-Help"
    },
    {
      id: 2,
      title: "Laskar Pelangi",
      author: "Penulis A",
      price: 75000,
      rating: 4.8,
      image: "/api/placeholder/200/300",
      category: "Fiksi"
    },
    {
      id: 3,
      title: "Filosofi Teras",
      author: "Penulis B",
      price: 95000,
      rating: 4.6,
      image: "/api/placeholder/200/300",
      category: "Filsafat"
    },
    {
      id: 4,
      title: "Bumi Manusia",
      author: "Penulis C",
      price: 85000,
      rating: 4.9,
      image: "/api/placeholder/200/300",
      category: "Sastra"
    }
  ];

  const categories = [
    "Semua Kategori",
    "Fiksi",
    "Non-Fiksi",
    "Self-Help",
    "Teknologi",
    "Bisnis",
    "Sastra",
    "Anak-Anak"
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <BookOpen className="h-8 w-8 text-primary" />
                <span className="text-xl font-bold">TokoBukuKu</span>
              </div>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <form onSubmit={handleSearch} className="relative w-full">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Cari buku favorit Anda..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </form>
            </div>

            {/* Navigation */}
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="icon" className="md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <Heart className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="relative">
                <Link href="/cart">
                  <ShoppingCart className="h-5 w-5" />
                  {totalItems > 0 && (
                    <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                      {totalItems}
                    </Badge>
                  )}
                </Link>
              </Button>
              <Button>Masuk</Button>
            </div>
          </div>

          {/* Mobile Search */}
          <div className="pb-3 md:hidden">
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Cari buku favorit Anda..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </form>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary/10 to-primary/5 py-16 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">
                Temukan Dunia Melalui <span className="text-primary">Buku</span>
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Jelajahi ribuan judul buku berkualitas dari berbagai genre. 
                Dari fiksi hingga non-fiksi, temukan pengetahuan dan hiburan 
                dalam satu tempat.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="text-lg">
                  Mulai Berbelanja
                </Button>
                <Button variant="outline" size="lg" className="text-lg">
                  Lihat Promo
                </Button>
              </div>
            </div>
            <div className="relative">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-4">
                  <Card className="transform hover:scale-105 transition-transform">
                    <CardContent className="p-4">
                      <div className="aspect-[3/4] bg-muted rounded-lg flex items-center justify-center">
                        <BookOpen className="h-12 w-12 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="transform hover:scale-105 transition-transform">
                    <CardContent className="p-4">
                      <div className="aspect-[3/4] bg-muted rounded-lg flex items-center justify-center">
                        <BookOpen className="h-12 w-12 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
                <div className="space-y-4 pt-8">
                  <Card className="transform hover:scale-105 transition-transform">
                    <CardContent className="p-4">
                      <div className="aspect-[3/4] bg-muted rounded-lg flex items-center justify-center">
                        <BookOpen className="h-12 w-12 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="transform hover:scale-105 transition-transform">
                    <CardContent className="p-4">
                      <div className="aspect-[3/4] bg-muted rounded-lg flex items-center justify-center">
                        <BookOpen className="h-12 w-12 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold mb-6">Kategori Buku</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((category, index) => (
              <Link 
                key={index} 
                href={index === 0 ? "/" : `/category/${category.toLowerCase().replace(" ", "-")}`}
              >
                <Button
                  variant={index === 0 ? "default" : "outline"}
                  className="mb-2"
                >
                  {category}
                </Button>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Books */}
      <section className="py-12 bg-muted/50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold">Buku Unggulan</h2>
            <Button variant="outline">Lihat Semua</Button>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredBooks.map((book) => (
              <Link key={book.id} href={`/book/${book.id}`}>
                <Card className="group hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="aspect-[3/4] bg-muted rounded-lg mb-4 flex items-center justify-center">
                      <BookOpen className="h-16 w-16 text-muted-foreground" />
                    </div>
                    <div className="space-y-2">
                      <Badge variant="secondary" className="text-xs">
                        {book.category}
                      </Badge>
                      <h3 className="font-semibold line-clamp-2">{book.title}</h3>
                      <p className="text-sm text-muted-foreground">{book.author}</p>
                      <div className="flex items-center gap-1">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`h-4 w-4 ${
                                i < Math.floor(book.rating)
                                  ? "fill-yellow-400 text-yellow-400"
                                  : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {book.rating}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-lg font-bold">
                          Rp {book.price.toLocaleString("id-ID")}
                        </span>
                        <Button size="sm" onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleBuyNow(book.id, book.title);
                        }}>Beli</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-foreground text-background py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <BookOpen className="h-6 w-6" />
                <span className="text-lg font-bold">TokoBukuKu</span>
              </div>
              <p className="text-sm opacity-90">
                Toko buku online terpercaya dengan koleksi lengkap dan harga terbaik.
              </p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Layanan</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:underline">Pengiriman</a></li>
                <li><a href="#" className="hover:underline">Pembayaran</a></li>
                <li><a href="#" className="hover:underline">Pengembalian</a></li>
                <li><a href="#" className="hover:underline">Bantuan</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Perusahaan</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:underline">Tentang Kami</a></li>
                <li><a href="#" className="hover:underline">Karir</a></li>
                <li><a href="#" className="hover:underline">Blog</a></li>
                <li><a href="#" className="hover:underline">Kontak</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Ikuti Kami</h3>
              <div className="flex space-x-4">
                <Button variant="secondary" size="icon">FB</Button>
                <Button variant="secondary" size="icon">IG</Button>
                <Button variant="secondary" size="icon">TW</Button>
                <Button variant="secondary" size="icon">YT</Button>
              </div>
            </div>
          </div>
          <div className="border-t border-white/20 mt-8 pt-8 text-center text-sm opacity-75">
            <p>&copy; 2024 TokoBukuKu. Hak Cipta Dilindungi.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}