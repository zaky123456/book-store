"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ShoppingCart, 
  Heart, 
  Star, 
  BookOpen, 
  Truck, 
  Shield, 
  RotateCcw,
  Minus,
  Plus,
  Share2
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { useToast } from "@/hooks/use-toast";

export default function BookDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { addToCart, getTotalItems } = useCartStore();
  const { toast } = useToast();
  const [quantity, setQuantity] = useState(1);
  const [selectedTab, setSelectedTab] = useState("description");
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);

  const [userId] = useState("user-1"); // Mock user ID

  // Sample book data - in real app this would come from API
  const book = {
    id: params.id,
    title: "Laskar Pelangi",
    author: "Penulis A",
    publisher: "Penerbit X",
    isbn: "978-602-291-064-7",
    pages: 529,
    language: "Bahasa Indonesia",
    publishDate: "2005",
    price: 75000,
    originalPrice: 85000,
    discount: 12,
    rating: 4.8,
    reviews: 1247,
    stock: 15,
    category: "Fiksi",
    description: "Laskar Pelangi adalah novel pertama karya Penulis A yang diterbitkan oleh Penerbit X pada tahun 2005. Novel ini bercerita tentang kehidupan 10 anak dari keluarga miskin yang bersekolah di SD Muhammadiyah di Belitung.",
    longDescription: `Novel ini mengisahkan perjalanan hidup Ikal dan sembilan temannya yang akrab disebut Laskar Pelangi. Mereka adalah anak-anak dari keluarga miskin yang bersekolah di SD Muhammadiyah, sekolah tua yang nyaris roboh di Belitung.

Dengan latar belakang keindahan alam Belitung yang memukau, Penulis A menghadirkan cerita yang mengharukan sekaligus menginspirasi. Kisah persahabatan, perjuangan, dan mimpi anak-anak Belitung ini berhasil menyentuh hati jutaan pembaca di Indonesia.

Melalui tokoh Ikal dan Lintang, penulis mengajak pembaca untuk melihat bahwa kemiskinan bukanlah penghalang untuk meraih mimpi. Dengan semangat belajar yang tinggi dan bimbingan guru-guru yang luar biasa, Laskar Pelangi membuktikan bahwa pendidikan adalah kunci untuk mengubah nasib.`,
    features: [
      "Best Seller Novel Indonesia",
      "Telah terjual lebih dari 5 juta eksemplar",
      "Diadaptasi menjadi film layar lebar",
      "Mendapat penghargaan internasional"
    ],
    specifications: {
      "Berat": "400 gram",
      "Dimensi": "20 cm x 14 cm",
      "Jenis Cover": "Soft Cover",
      "Kertas": "Bookpaper",
      "Jenis Isi": "Berwarna"
    }
  };

  const relatedBooks = [
    {
      id: 2,
      title: "Sang Pemimpi",
      author: "Penulis B",
      price: 69000,
      rating: 4.6,
      image: "/api/placeholder/150/225"
    },
    {
      id: 3,
      title: "Edensor",
      author: "Penulis C",
      price: 79000,
      rating: 4.5,
      image: "/api/placeholder/150/225"
    },
    {
      id: 4,
      title: "Maryamah Karpov",
      author: "Penulis D",
      price: 85000,
      rating: 4.7,
      image: "/api/placeholder/150/225"
    }
  ];

  const handleAddToCart = async () => {
    try {
      setIsAddingToCart(true);
      await addToCart(userId, book.id, quantity);
      toast({
        title: "Berhasil",
        description: `${quantity} buku "${book.title}" telah ditambahkan ke keranjang`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Gagal menambahkan ke keranjang. Silakan coba lagi",
        variant: "destructive",
      });
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleBuyNow = async () => {
    try {
      setIsBuyingNow(true);
      console.log('Adding to cart for buy now:', { userId, bookId: book.id, quantity });
      
      // Add to cart first, then navigate to checkout
      await addToCart(userId, book.id, quantity);
      
      console.log('Successfully added to cart, navigating to checkout');
      toast({
        title: "Berhasil",
        description: "Item ditambahkan ke keranjang, mengalihkan ke checkout...",
      });
      
      // Small delay to ensure state is updated
      setTimeout(() => {
        router.push("/checkout");
      }, 500);
    } catch (error) {
      console.error('Buy now error:', error);
      toast({
        title: "Error",
        description: "Gagal memproses pembelian. Silakan coba lagi",
        variant: "destructive",
      });
    } finally {
      setIsBuyingNow(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb */}
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
          <button 
            onClick={() => router.push("/")}
            className="hover:text-foreground"
          >
            Beranda
          </button>
          <span>/</span>
          <button 
            onClick={() => router.push("/category/fiksi")}
            className="hover:text-foreground"
          >
            Fiksi
          </button>
          <span>/</span>
          <span className="text-foreground">{book.title}</span>
        </nav>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Book Image */}
          <div className="space-y-4">
            <div className="aspect-[3/4] bg-muted rounded-lg flex items-center justify-center">
              <BookOpen className="h-32 w-32 text-muted-foreground" />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1, 2, 3, 4].map((index) => (
                <div key={index} className="aspect-[3/4] bg-muted rounded cursor-pointer hover:ring-2 hover:ring-primary">
                  <BookOpen className="h-8 w-8 text-muted-foreground mx-auto mt-4" />
                </div>
              ))}
            </div>
          </div>

          {/* Book Details */}
          <div className="space-y-6">
            <div>
              <Badge className="mb-2">{book.category}</Badge>
              <h1 className="text-3xl font-bold mb-2">{book.title}</h1>
              <p className="text-lg text-muted-foreground mb-4">oleh {book.author}</p>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-1">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`h-5 w-5 ${
                          i < Math.floor(book.rating)
                            ? "fill-yellow-400 text-yellow-400"
                            : "text-gray-300"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-semibold">{book.rating}</span>
                  <span className="text-muted-foreground">({book.reviews} ulasan)</span>
                </div>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <div>
                  <span className="text-3xl font-bold text-primary">
                    Rp {book.price.toLocaleString("id-ID")}
                  </span>
                  {book.originalPrice && (
                    <span className="ml-2 text-lg text-muted-foreground line-through">
                      Rp {book.originalPrice.toLocaleString("id-ID")}
                    </span>
                  )}
                </div>
                {book.discount && (
                  <Badge variant="destructive">-{book.discount}%</Badge>
                )}
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
                <span>Stok: {book.stock} tersedia</span>
                <span>•</span>
                <span>Penerbit: {book.publisher}</span>
                <span>•</span>
                <span>{book.pages} halaman</span>
              </div>
            </div>

            {/* Quantity and Actions */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="font-semibold">Jumlah:</span>
                <div className="flex items-center border rounded-lg">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <Minus className="h-4 w-4" />
                  </Button>
                  <span className="px-4 py-2 min-w-[60px] text-center">{quantity}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setQuantity(Math.min(book.stock, quantity + 1))}
                    disabled={quantity >= book.stock}
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  size="lg" 
                  className="flex-1"
                  onClick={handleBuyNow}
                  disabled={isBuyingNow || quantity > book.stock}
                >
                  {isBuyingNow ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Memproses...
                    </>
                  ) : (
                    "Beli Sekarang"
                  )}
                </Button>
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="flex-1"
                  onClick={handleAddToCart}
                  disabled={isAddingToCart || quantity > book.stock}
                >
                  {isAddingToCart ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                      Menambahkan...
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="h-4 w-4 mr-2" />
                      Tambah ke Keranjang
                    </>
                  )}
                </Button>
                <Button variant="outline" size="icon">
                  <Heart className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon">
                  <Share2 className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Shipping Info */}
            <Card>
              <CardContent className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                  <div className="flex flex-col items-center gap-2">
                    <Truck className="h-6 w-6 text-primary" />
                    <span className="text-sm font-semibold">Gratis Ongkir</span>
                    <span className="text-xs text-muted-foreground">Min. belanja 100rb</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <Shield className="h-6 w-6 text-primary" />
                    <span className="text-sm font-semibold">Original</span>
                    <span className="text-xs text-muted-foreground">100% Original</span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <RotateCcw className="h-6 w-6 text-primary" />
                    <span className="text-sm font-semibold">Easy Return</span>
                    <span className="text-xs text-muted-foreground">30 hari</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Book Information Tabs */}
        <div className="mt-12">
          <Tabs value={selectedTab} onValueChange={setSelectedTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="description">Deskripsi</TabsTrigger>
              <TabsTrigger value="specifications">Spesifikasi</TabsTrigger>
              <TabsTrigger value="features">Fitur</TabsTrigger>
              <TabsTrigger value="reviews">Ulasan</TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="mt-6">
              <div className="prose max-w-none">
                <h3 className="text-xl font-semibold mb-4">Deskripsi Produk</h3>
                <p className="text-muted-foreground mb-4">{book.description}</p>
                <p className="text-muted-foreground">{book.longDescription}</p>
              </div>
            </TabsContent>

            <TabsContent value="specifications" className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-xl font-semibold mb-4">Informasi Buku</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Judul</span>
                      <span>{book.title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Penulis</span>
                      <span>{book.author}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Penerbit</span>
                      <span>{book.publisher}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">ISBN</span>
                      <span>{book.isbn}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Bahasa</span>
                      <span>{book.language}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tahun Terbit</span>
                      <span>{book.publishDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Halaman</span>
                      <span>{book.pages} halaman</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-4">Spesifikasi Fisik</h3>
                  <div className="space-y-3">
                    {Object.entries(book.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between">
                        <span className="text-muted-foreground">{key}</span>
                        <span>{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="features" className="mt-6">
              <h3 className="text-xl font-semibold mb-4">Fitur Produk</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {book.features.map((feature, index) => (
                  <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                    <Star className="h-5 w-5 text-primary" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-6">
              <h3 className="text-xl font-semibold mb-4">Ulasan Pembeli</h3>
              <div className="space-y-4">
                {/* Sample reviews */}
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">Budi Santoso</span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < 5 ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">2 hari yang lalu</span>
                  </div>
                  <p className="text-muted-foreground">
                    Buku yang sangat inspiratif! Ceritanya menyentuh dan mengajarkan banyak nilai kehidupan. 
                    Recommended banget untuk dibaca.
                  </p>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold">Siti Nurhaliza</span>
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < 4 ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="text-sm text-muted-foreground">1 minggu yang lalu</span>
                  </div>
                  <p className="text-muted-foreground">
                    Packing rapi, buku original, dan pengiriman cepat. Isi buku sangat bagus dan 
                    layak untuk dikoleksi.
                  </p>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Related Books */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold mb-6">Buku Terkait</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {relatedBooks.map((relatedBook) => (
              <Card key={relatedBook.id} className="group hover:shadow-lg transition-shadow cursor-pointer">
                <CardContent className="p-4">
                  <div className="aspect-[3/4] bg-muted rounded-lg mb-4 flex items-center justify-center">
                    <BookOpen className="h-16 w-16 text-muted-foreground" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="font-semibold line-clamp-2">{relatedBook.title}</h3>
                    <p className="text-sm text-muted-foreground">{relatedBook.author}</p>
                    <div className="flex items-center gap-1">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < Math.floor(relatedBook.rating)
                                ? "fill-yellow-400 text-yellow-400"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {relatedBook.rating}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold">
                        Rp {relatedBook.price.toLocaleString("id-ID")}
                      </span>
                      <Button size="sm">Beli</Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}