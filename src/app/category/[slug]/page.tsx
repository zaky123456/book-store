"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  Search, 
  ShoppingCart, 
  BookOpen, 
  Star, 
  Heart, 
  Filter,
  Grid,
  List,
  ArrowLeft,
  SortAsc,
  SortDesc
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/stores/cart-store";
import { useToast } from "@/hooks/use-toast";

export default function CategoryPage({ params }: { params: { slug: string } }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToCart } = useCartStore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [sortBy, setSortBy] = useState("relevance");
  const [viewMode, setViewMode] = useState("grid");
  const [cartItems, setCartItems] = useState(0);
  const [userId] = useState("user-1"); // Mock user ID

  // Category mapping
  const categoryMap: Record<string, string> = {
    "fiksi": "Fiksi",
    "non-fiksi": "Non-Fiksi",
    "self-help": "Self-Help",
    "teknologi": "Teknologi",
    "bisnis": "Bisnis",
    "sastra": "Sastra",
    "anak-anak": "Anak-Anak"
  };

  const categoryName = categoryMap[params.slug] || params.slug;

  // Sample books data - in real app this would come from API
  const allBooks = [
    {
      id: 1,
      title: "Laskar Pelangi",
      author: "Penulis A",
      price: 75000,
      originalPrice: 85000,
      discount: 12,
      rating: 4.8,
      reviews: 1247,
      category: "Fiksi",
      publisher: "Penerbit X",
      stock: 15
    },
    {
      id: 2,
      title: "Sang Pemimpi",
      author: "Penulis A",
      price: 69000,
      rating: 4.6,
      reviews: 892,
      category: "Fiksi",
      publisher: "Penerbit X",
      stock: 23
    },
    {
      id: 3,
      title: "Edensor",
      author: "Penulis A",
      price: 79000,
      rating: 4.5,
      reviews: 654,
      category: "Fiksi",
      publisher: "Penerbit X",
      stock: 8
    },
    {
      id: 4,
      title: "Bumi Manusia",
      author: "Penulis B",
      price: 85000,
      rating: 4.9,
      reviews: 2103,
      category: "Sastra",
      publisher: "Penerbit Y",
      stock: 12
    },
    {
      id: 5,
      title: "Filosofi Teras",
      author: "Penulis C",
      price: 95000,
      rating: 4.6,
      reviews: 1567,
      category: "Filsafat",
      publisher: "Penerbit Z",
      stock: 19
    },
    {
      id: 6,
      title: "Seni Berpikir Positif",
      author: "Penulis A",
      price: 89000,
      rating: 4.5,
      reviews: 934,
      category: "Self-Help",
      publisher: "Penerbit X",
      stock: 25
    },
    {
      id: 7,
      title: "Atomic Habits",
      author: "Penulis D",
      price: 99000,
      originalPrice: 120000,
      discount: 18,
      rating: 4.7,
      reviews: 2341,
      category: "Self-Help",
      publisher: "Penerbit W",
      stock: 30
    },
    {
      id: 8,
      title: "The Lean Startup",
      author: "Penulis E",
      price: 88000,
      rating: 4.4,
      reviews: 756,
      category: "Bisnis",
      publisher: "Penerbit W",
      stock: 14
    }
  ];

  // Filter books by category and search query
  const filteredBooks = useMemo(() => {
    let books = allBooks.filter(book => 
      book.category.toLowerCase() === categoryName.toLowerCase() &&
      (book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
       book.author.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    // Sort books
    switch (sortBy) {
      case "price-low":
        books.sort((a, b) => a.price - b.price);
        break;
      case "price-high":
        books.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        books.sort((a, b) => b.rating - a.rating);
        break;
      case "newest":
        books.sort((a, b) => b.id - a.id);
        break;
      default:
        // relevance - keep original order
        break;
    }

    return books;
  }, [allBooks, categoryName, searchQuery, sortBy]);

  const categories = [
    { name: "Semua Kategori", slug: "/" },
    { name: "Fiksi", slug: "/category/fiksi" },
    { name: "Non-Fiksi", slug: "/category/non-fiksi" },
    { name: "Self-Help", slug: "/category/self-help" },
    { name: "Teknologi", slug: "/category/teknologi" },
    { name: "Bisnis", slug: "/category/bisnis" },
    { name: "Sastra", slug: "/category/sastra" },
    { name: "Anak-Anak", slug: "/category/anak-anak" }
  ];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set("search", searchQuery);
    router.push(`/category/${params.slug}?${params.toString()}`);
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
              <Button variant="ghost" size="icon">
                <Heart className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="relative">
                <ShoppingCart className="h-5 w-5" />
                {cartItems > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 text-xs">
                    {cartItems}
                  </Badge>
                )}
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

      {/* Breadcrumb */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">
            Beranda
          </Link>
          <span>/</span>
          <span className="text-foreground">{categoryName}</span>
        </nav>
      </div>

      {/* Category Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">Kategori {categoryName}</h1>
            <p className="text-muted-foreground">
              Temukan {filteredBooks.length} buku dalam kategori {categoryName}
            </p>
          </div>
          <Link href="/">
            <Button variant="outline" className="mt-4 md:mt-0">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali ke Beranda
            </Button>
          </Link>
        </div>

        {/* Filters and Sorting */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <div className="flex items-center gap-4">
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Urutkan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Relevansi</SelectItem>
                <SelectItem value="price-low">Harga Terendah</SelectItem>
                <SelectItem value="price-high">Harga Tertinggi</SelectItem>
                <SelectItem value="rating">Rating Tertinggi</SelectItem>
                <SelectItem value="newest">Terbaru</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center gap-2 ml-auto">
            <Button
              variant={viewMode === "grid" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("grid")}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === "list" ? "default" : "outline"}
              size="icon"
              onClick={() => setViewMode("list")}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Books Grid/List */}
        {filteredBooks.length > 0 ? (
          <div className={
            viewMode === "grid" 
              ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
              : "space-y-4"
          }>
            {filteredBooks.map((book) => (
              <Link key={book.id} href={`/book/${book.id}`}>
                <Card className={
                  viewMode === "grid"
                    ? "group hover:shadow-lg transition-shadow cursor-pointer"
                    : "group hover:shadow-lg transition-shadow cursor-pointer"
                }>
                  <CardContent className={
                    viewMode === "grid" ? "p-4" : "p-6"
                  }>
                    <div className={
                      viewMode === "grid"
                        ? "aspect-[3/4] bg-muted rounded-lg mb-4 flex items-center justify-center"
                        : "flex"
                    }>
                      <div className={
                        viewMode === "grid"
                          ? ""
                          : "aspect-[3/4] bg-muted rounded-lg mr-6 flex items-center justify-center w-32"
                      }>
                        <BookOpen className={
                          viewMode === "grid"
                            ? "h-16 w-16 text-muted-foreground"
                            : "h-12 w-12 text-muted-foreground"
                        } />
                      </div>
                      
                      <div className={
                        viewMode === "grid" ? "space-y-2" : "flex-1 space-y-2"
                      }>
                        <Badge variant="secondary" className="text-xs">
                          {book.category}
                        </Badge>
                        <h3 className={
                          viewMode === "grid"
                            ? "font-semibold line-clamp-2"
                            : "font-semibold text-lg"
                        }>
                          {book.title}
                        </h3>
                        <p className="text-sm text-muted-foreground">{book.author}</p>
                        <p className="text-xs text-muted-foreground">{book.publisher}</p>
                        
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
                            {book.rating} ({book.reviews})
                          </span>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <span className={
                              viewMode === "grid"
                                ? "text-lg font-bold"
                                : "text-xl font-bold"
                            }>
                              Rp {book.price.toLocaleString("id-ID")}
                            </span>
                            {book.originalPrice && (
                              <span className="ml-2 text-sm text-muted-foreground line-through">
                                Rp {book.originalPrice.toLocaleString("id-ID")}
                              </span>
                            )}
                          </div>
                          <Button size="sm" onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              handleBuyNow(book.id, book.title);
                            }}>Beli</Button>
                        </div>
                        
                        {book.stock < 10 && (
                          <Badge variant="destructive" className="text-xs">
                            Stok tersisa {book.stock}
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Tidak ada buku ditemukan</h3>
            <p className="text-muted-foreground mb-4">
              Tidak ada buku dalam kategori "{categoryName}" yang cocok dengan pencarian Anda.
            </p>
            <Button onClick={() => setSearchQuery("")}>
              Hapus Pencarian
            </Button>
          </div>
        )}
      </div>

      {/* Related Categories */}
      <div className="bg-muted/50 py-12">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold mb-6">Kategori Lainnya</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {categories
              .filter(cat => cat.name !== "Semua Kategori" && cat.name !== categoryName)
              .map((category) => (
                <Link key={category.slug} href={category.slug}>
                  <Card className="group hover:shadow-md transition-shadow cursor-pointer text-center">
                    <CardContent className="p-6">
                      <BookOpen className="h-8 w-8 text-primary mx-auto mb-2" />
                      <h3 className="font-medium">{category.name}</h3>
                    </CardContent>
                  </Card>
                </Link>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}