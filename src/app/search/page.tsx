"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { 
  Search, 
  ShoppingCart, 
  BookOpen, 
  Star, 
  Heart, 
  Filter,
  Grid,
  List,
  X,
  SortAsc,
  SortDesc,
  RotateCcw
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCartStore } from "@/stores/cart-store";
import { useToast } from "@/hooks/use-toast";

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addToCart } = useCartStore();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [sortBy, setSortBy] = useState("relevance");
  const [viewMode, setViewMode] = useState("grid");
  const [cartItems, setCartItems] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [userId] = useState("user-1"); // Mock user ID
  
  // Filter states
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 200000]);
  const [minRating, setMinRating] = useState(0);
  const [inStock, setInStock] = useState(false);
  const [hasDiscount, setHasDiscount] = useState(false);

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
      stock: 15,
      publishYear: 2005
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
      stock: 23,
      publishYear: 2006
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
      stock: 8,
      publishYear: 2007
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
      stock: 12,
      publishYear: 1980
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
      stock: 19,
      publishYear: 2018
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
      stock: 25,
      publishYear: 2019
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
      stock: 30,
      publishYear: 2018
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
      stock: 14,
      publishYear: 2011
    },
    {
      id: 9,
      title: "Clean Code",
      author: "Penulis F",
      price: 120000,
      originalPrice: 150000,
      discount: 20,
      rating: 4.8,
      reviews: 1876,
      category: "Teknologi",
      publisher: "Penerbit V",
      stock: 22,
      publishYear: 2008
    },
    {
      id: 10,
      title: "Harry Potter and the Philosopher's Stone",
      author: "Penulis G",
      price: 95000,
      rating: 4.7,
      reviews: 3421,
      category: "Fiksi",
      publisher: "Penerbit W",
      stock: 35,
      publishYear: 1997
    }
  ];

  const categories = [
    "Fiksi", "Non-Fiksi", "Self-Help", "Teknologi", "Bisnis", "Sastra", "Anak-Anak", "Filsafat"
  ];

  // Filter and sort books
  const filteredBooks = useMemo(() => {
    let books = allBooks.filter(book => {
      // Search filter
      if (searchQuery && !book.title.toLowerCase().includes(searchQuery.toLowerCase()) && 
          !book.author.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false;
      }

      // Category filter
      if (selectedCategories.length > 0 && !selectedCategories.includes(book.category)) {
        return false;
      }

      // Price range filter
      if (book.price < priceRange[0] || book.price > priceRange[1]) {
        return false;
      }

      // Rating filter
      if (book.rating < minRating) {
        return false;
      }

      // Stock filter
      if (inStock && book.stock === 0) {
        return false;
      }

      // Discount filter
      if (hasDiscount && !book.discount) {
        return false;
      }

      return true;
    });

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
        books.sort((a, b) => b.publishYear - a.publishYear);
        break;
      case "oldest":
        books.sort((a, b) => a.publishYear - b.publishYear);
        break;
      case "popular":
        books.sort((a, b) => b.reviews - a.reviews);
        break;
      default:
        // relevance - prioritize search query matches
        if (searchQuery) {
          books.sort((a, b) => {
            const aTitleMatch = a.title.toLowerCase().includes(searchQuery.toLowerCase());
            const bTitleMatch = b.title.toLowerCase().includes(searchQuery.toLowerCase());
            if (aTitleMatch && !bTitleMatch) return -1;
            if (!aTitleMatch && bTitleMatch) return 1;
            return 0;
          });
        }
        break;
    }

    return books;
  }, [allBooks, searchQuery, selectedCategories, priceRange, minRating, inStock, hasDiscount, sortBy]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    router.push(`/search?${params.toString()}`);
  };

  const clearAllFilters = () => {
    setSelectedCategories([]);
    setPriceRange([0, 200000]);
    setMinRating(0);
    setInStock(false);
    setHasDiscount(false);
  };

  const toggleCategory = (category: string) => {
    setSelectedCategories(prev => 
      prev.includes(category) 
        ? prev.filter(c => c !== category)
        : [...prev, category]
    );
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

  const activeFiltersCount = [
    selectedCategories.length > 0,
    priceRange[0] > 0 || priceRange[1] < 200000,
    minRating > 0,
    inStock,
    hasDiscount
  ].filter(Boolean).length;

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

      {/* Search Results Header */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              {searchQuery ? `Hasil pencarian untuk "${searchQuery}"` : "Semua Buku"}
            </h1>
            <p className="text-muted-foreground">
              Ditemukan {filteredBooks.length} buku
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowFilters(!showFilters)}
              className="sm:hidden"
            >
              <Filter className="h-4 w-4 mr-2" />
              Filter ({activeFiltersCount})
            </Button>
            
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Urutkan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Relevansi</SelectItem>
                <SelectItem value="price-low">Harga Terendah</SelectItem>
                <SelectItem value="price-high">Harga Tertinggi</SelectItem>
                <SelectItem value="rating">Rating Tertinggi</SelectItem>
                <SelectItem value="newest">Terbaru</SelectItem>
                <SelectItem value="oldest">Terlama</SelectItem>
                <SelectItem value="popular">Terpopuler</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="flex border rounded-lg">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="icon"
                onClick={() => setViewMode("grid")}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="icon"
                onClick={() => setViewMode("list")}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="flex gap-6">
          {/* Filters Sidebar */}
          <div className={`${
            showFilters ? "block absolute inset-0 bg-background z-40 p-4 sm:relative sm:block sm:w-64" : "hidden sm:block sm:w-64"
          }`}>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-lg">Filter</CardTitle>
                <div className="flex items-center gap-2">
                  {activeFiltersCount > 0 && (
                    <Badge variant="secondary">{activeFiltersCount}</Badge>
                  )}
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    onClick={() => setShowFilters(false)}
                    className="sm:hidden"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    onClick={clearAllFilters}
                    disabled={activeFiltersCount === 0}
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Categories */}
                <div>
                  <h4 className="font-medium mb-3">Kategori</h4>
                  <div className="space-y-2">
                    {categories.map((category) => (
                      <label key={category} className="flex items-center space-x-2 cursor-pointer">
                        <Checkbox
                          checked={selectedCategories.includes(category)}
                          onCheckedChange={() => toggleCategory(category)}
                        />
                        <span className="text-sm">{category}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <h4 className="font-medium mb-3">Rentang Harga</h4>
                  <div className="space-y-3">
                    <Slider
                      value={priceRange}
                      onValueChange={setPriceRange}
                      max={200000}
                      step={10000}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>Rp {priceRange[0].toLocaleString("id-ID")}</span>
                      <span>Rp {priceRange[1].toLocaleString("id-ID")}</span>
                    </div>
                  </div>
                </div>

                {/* Rating */}
                <div>
                  <h4 className="font-medium mb-3">Rating Minimum</h4>
                  <Select value={minRating.toString()} onValueChange={(value) => setMinRating(parseInt(value))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0">Semua Rating</SelectItem>
                      <SelectItem value="4">4 ke atas</SelectItem>
                      <SelectItem value="3">3 ke atas</SelectItem>
                      <SelectItem value="2">2 ke atas</SelectItem>
                      <SelectItem value="1">1 ke atas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Additional Filters */}
                <div className="space-y-3">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <Checkbox
                      checked={inStock}
                      onCheckedChange={(checked) => setInStock(checked as boolean)}
                    />
                    <span className="text-sm">Stok tersedia</span>
                  </label>
                  
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <Checkbox
                      checked={hasDiscount}
                      onCheckedChange={(checked) => setHasDiscount(checked as boolean)}
                    />
                    <span className="text-sm">Ada diskon</span>
                  </label>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div className="flex-1">
            {filteredBooks.length > 0 ? (
              <div className={
                viewMode === "grid" 
                  ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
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
                            
                            {book.stock < 10 && book.stock > 0 && (
                              <Badge variant="destructive" className="text-xs">
                                Stok tersisa {book.stock}
                              </Badge>
                            )}
                            {book.stock === 0 && (
                              <Badge variant="secondary" className="text-xs">
                                Habis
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
                <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Tidak ada buku ditemukan</h3>
                <p className="text-muted-foreground mb-4">
                  Tidak ada buku yang cocok dengan kriteria pencarian dan filter Anda.
                </p>
                <Button onClick={clearAllFilters}>
                  Hapus Semua Filter
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}