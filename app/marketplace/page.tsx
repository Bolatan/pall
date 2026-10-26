'use client';

import React, { useState } from 'react';
import {
  ShoppingBag,
  Compass,
  Store,
  MapPin,
  Search,
  ShoppingCart,
  Plus,
  Minus,
  CheckCircle2,
  Trash2,
  Calendar,
  Clock,
  User,
  Star,
  Phone,
  Send,
  X,
  Sparkles,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/components/language-provider';
import { useAuth } from '@/components/auth-provider';
import {
  marketplaceProducts,
  guidedTours,
  localBusinesses,
  sacredLandmarks,
  sampleVendors,
} from '@/lib/data';
import type { Product, Tour, LocalBusiness, Landmark } from '@/lib/data';

function formatCurrency(amount: number, currency: string = 'NGN') {
  return `₦${amount.toLocaleString()}`;
}

export default function MarketplacePage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState('products');

  // Products & Shopping Cart state
  const [productCategory, setProductCategory] = useState('all');
  const [cartItems, setCartItems] = useState<{ product: Product; quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [checkoutSuccessMsg, setCheckoutSuccessMsg] = useState<string | null>(null);

  // Business Directory search state
  const [bizSearch, setBizSearch] = useState('');

  // Tour Booking modal state
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);
  const [tourDate, setTourDate] = useState('');
  const [tourGuests, setTourGuests] = useState(1);
  const [tourBookedSuccess, setTourBookedSuccess] = useState(false);

  // Vendor Application form state
  const [vendorBusinessName, setVendorBusinessName] = useState('');
  const [vendorCategory, setVendorCategory] = useState('crafts');
  const [vendorSubmitted, setVendorSubmitted] = useState(false);

  // Cart operations
  const addToCart = (product: Product) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity: qty } : item
      )
    );
  };

  const cartTotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const handleCheckoutCart = () => {
    const orderRef = `ORD-2026-${Math.floor(10000 + Math.random() * 90000)}`;
    setCheckoutSuccessMsg(orderRef);
    setCartItems([]);
  };

  // Filtered products
  const filteredProducts = marketplaceProducts.filter((p) =>
    productCategory === 'all' ? true : p.category === productCategory
  );

  // Filtered businesses
  const filteredBusinesses = localBusinesses.filter((b) =>
    b.name.toLowerCase().includes(bizSearch.toLowerCase()) ||
    b.category[language].toLowerCase().includes(bizSearch.toLowerCase()) ||
    b.quarter[language].toLowerCase().includes(bizSearch.toLowerCase())
  );

  // Tour booking
  const handleBookTourSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTourBookedSuccess(true);
    setTimeout(() => {
      setTourBookedSuccess(false);
      setSelectedTour(null);
    }, 4000);
  };

  // Vendor application
  const handleVendorApply = (e: React.FormEvent) => {
    e.preventDefault();
    setVendorSubmitted(true);
    setTimeout(() => {
      setVendorSubmitted(false);
      setVendorBusinessName('');
    }, 4000);
  };

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative min-h-[40vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600"
            alt={t('mkt.title')}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/85 via-secondary/65 to-background" />
        </div>
        <div className="absolute right-0 top-0 h-full w-2 bg-kente opacity-60" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 lg:px-8">
          <Badge className="mb-4 w-fit border-gold/40 bg-gold/10 text-gold backdrop-blur-sm">
            <ShoppingBag className="mr-1.5 h-3.5 w-3.5" />
            {language === 'en' ? 'Crafts & Tourism' : 'Ọjà Ọnà & Ìrìn-Àjò'}
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-secondary-foreground sm:text-5xl lg:text-6xl">
            {t('mkt.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-secondary-foreground/85">{t('mkt.subtitle')}</p>
        </div>
      </section>

      {/* Main Tabs Container */}
      <section className="container mx-auto px-4 py-12 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
              <TabsList className="grid w-full grid-cols-2 lg:grid-cols-5 h-auto p-1 bg-muted/60">
                <TabsTrigger value="products" className="py-2.5 flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4" />
                  <span>{t('mkt.tab.products')}</span>
                </TabsTrigger>
                <TabsTrigger value="tours" className="py-2.5 flex items-center gap-2">
                  <Compass className="h-4 w-4" />
                  <span>{t('mkt.tab.tours')}</span>
                </TabsTrigger>
                <TabsTrigger value="directory" className="py-2.5 flex items-center gap-2">
                  <Store className="h-4 w-4" />
                  <span>{t('mkt.tab.directory')}</span>
                </TabsTrigger>
                <TabsTrigger value="landmarks" className="py-2.5 flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  <span>{t('mkt.tab.landmarks')}</span>
                </TabsTrigger>
                <TabsTrigger value="vendor" className="py-2.5 flex items-center gap-2">
                  <Sparkles className="h-4 w-4" />
                  <span>{t('mkt.tab.vendor')}</span>
                </TabsTrigger>
              </TabsList>

              {/* Shopping Cart Button Badge */}
              <Button
                variant="outline"
                className="relative border-gold/40 flex items-center gap-2"
                onClick={() => setIsCartOpen(true)}
              >
                <ShoppingCart className="h-4 w-4 text-primary" />
                <span>{t('mkt.cart.title')}</span>
                {cartItems.length > 0 && (
                  <Badge className="ml-1 bg-gold text-gold-foreground text-xs px-1.5 py-0.2">
                    {cartItems.reduce((a, b) => a + b.quantity, 0)}
                  </Badge>
                )}
              </Button>
            </div>

            {/* TAB 1: CRAFTS & TEXTILES CATALOG */}
            <TabsContent value="products" className="space-y-6">
              {/* Category Filters */}
              <div className="flex flex-wrap items-center gap-2 pb-2">
                {[
                  { value: 'all', label: 'All Crafts' },
                  { value: 'adire', label: 'Adire Textiles' },
                  { value: 'beadwork', label: 'Royal Beadwork' },
                  { value: 'bronze', label: 'Bronze Sculptures' },
                  { value: 'carving', label: 'Wood Carvings' },
                ].map((cat) => (
                  <Button
                    key={cat.value}
                    variant={productCategory === cat.value ? 'default' : 'outline'}
                    size="sm"
                    className={productCategory === cat.value ? 'bg-primary text-primary-foreground' : 'border-border'}
                    onClick={() => setProductCategory(cat.value)}
                  >
                    {cat.label}
                  </Button>
                ))}
              </div>

              {/* Product Grid */}
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {filteredProducts.map((product) => (
                  <Card key={product.id} className="group overflow-hidden border-border/60 shadow-md transition-all hover:border-gold/40 hover:shadow-xl flex flex-col justify-between">
                    <div>
                      <div className="relative aspect-square overflow-hidden bg-muted">
                        <img
                          src={product.image}
                          alt={product.title[language]}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        {product.featured && (
                          <div className="absolute top-3 left-3">
                            <Badge className="bg-gold text-gold-foreground">FEATURED</Badge>
                          </div>
                        )}
                      </div>

                      <div className="p-4">
                        <p className="text-xs text-muted-foreground font-medium">{product.vendorName}</p>
                        <h3 className="font-display text-base font-bold leading-tight mt-1">{product.title[language]}</h3>
                        <p className="mt-2 text-xs text-muted-foreground line-clamp-2">{product.description[language]}</p>
                      </div>
                    </div>

                    <div className="p-4 border-t border-border/40 flex items-center justify-between">
                      <div>
                        <p className="font-display text-base font-bold text-primary">{formatCurrency(product.price)}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {product.stock > 0 ? `${product.stock} ${t('mkt.products.stock')}` : t('mkt.products.outOfStock')}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        disabled={product.stock <= 0}
                        className="bg-primary text-primary-foreground hover:bg-primary/90"
                        onClick={() => addToCart(product)}
                      >
                        <Plus className="h-4 w-4 mr-1" />
                        {t('mkt.products.addCart')}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* TAB 2: GUIDED TOURS */}
            <TabsContent value="tours" className="space-y-6">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {guidedTours.map((tour) => (
                  <Card key={tour.id} className="overflow-hidden border-border/60 shadow-lg flex flex-col justify-between">
                    <div>
                      <div className="relative aspect-video overflow-hidden">
                        <img src={tour.image} alt={tour.title[language]} className="h-full w-full object-cover" />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-secondary/90 text-secondary-foreground">GUIDED TOUR</Badge>
                        </div>
                      </div>

                      <div className="p-6">
                        <h3 className="font-display text-xl font-bold">{tour.title[language]}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tour.description[language]}</p>

                        <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl border border-border/60 bg-muted/30 p-4 text-xs">
                          <div>
                            <span className="text-muted-foreground block">{t('mkt.tours.guide')}</span>
                            <strong className="text-foreground">{tour.guideName}</strong>
                          </div>
                          <div>
                            <span className="text-muted-foreground block">{t('mkt.tours.duration')}</span>
                            <strong className="text-foreground">{tour.duration[language]}</strong>
                          </div>
                          <div>
                            <span className="text-muted-foreground block">{t('mkt.tours.meeting')}</span>
                            <strong className="text-foreground">{tour.meetingPoint[language]}</strong>
                          </div>
                          <div>
                            <span className="text-muted-foreground block">{t('mkt.tours.slots')}</span>
                            <strong className="text-emerald-600 dark:text-emerald-400">
                              {tour.capacityPerSlot - tour.bookedCount} places left
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="p-6 border-t border-border/40 flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground uppercase">Price per Person</p>
                        <p className="font-display text-xl font-bold text-primary">{formatCurrency(tour.pricePerPerson)}</p>
                      </div>
                      <Button
                        className="bg-gradient-to-r from-primary to-gold text-primary-foreground"
                        onClick={() => {
                          setSelectedTour(tour);
                          setTourDate(tour.availableDates[0]);
                          setTourBookedSuccess(false);
                        }}
                      >
                        {t('mkt.tours.bookBtn')}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* TAB 3: LOCAL BUSINESS DIRECTORY */}
            <TabsContent value="directory" className="space-y-6">
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder={t('mkt.directory.search')}
                  value={bizSearch}
                  onChange={(e) => setBizSearch(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                {filteredBusinesses.map((biz) => (
                  <Card key={biz.id} className="p-6 border-border/60 shadow-md">
                    <div className="flex items-start justify-between">
                      <div>
                        <Badge className="bg-primary/10 text-primary border-primary/20 mb-2">
                          {biz.category[language]}
                        </Badge>
                        <h3 className="font-display text-lg font-bold">{biz.name}</h3>
                        <p className="text-xs text-gold font-medium mt-0.5">{biz.quarter[language]}</p>
                      </div>
                      <Badge variant="outline" className="border-emerald-500/40 text-emerald-600 text-[10px]">
                        APPROVED BUSINESS
                      </Badge>
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{biz.description[language]}</p>

                    <div className="mt-4 pt-4 border-t border-border/40 text-xs space-y-1.5 text-muted-foreground">
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-primary/60" />
                        <span>{biz.address[language]}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Phone className="h-3.5 w-3.5 text-primary/60" />
                        <span>{biz.phone}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3.5 w-3.5 text-primary/60" />
                        <span>{biz.hours[language]}</span>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* TAB 4: SACRED LANDMARKS */}
            <TabsContent value="landmarks" className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold">{t('mkt.landmarks.title')}</h2>
                <p className="text-sm text-muted-foreground">
                  Sacred shrines, ancient obelisks, and monuments of Ile-Ife with geographic locations.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {sacredLandmarks.map((lmk) => (
                  <Card key={lmk.id} className="overflow-hidden border-border/60 shadow-md flex flex-col justify-between">
                    <div>
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <img src={lmk.image} alt={lmk.name[language]} className="h-full w-full object-cover" />
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-gold text-gold-foreground">{lmk.category[language]}</Badge>
                        </div>
                      </div>

                      <div className="p-5">
                        <h3 className="font-display text-lg font-bold">{lmk.name[language]}</h3>
                        <p className="text-xs text-gold font-medium mt-1">{lmk.quarter[language]}</p>
                        <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{lmk.description[language]}</p>
                      </div>
                    </div>

                    <div className="p-4 border-t border-border/40">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="w-full border-gold/40 text-xs flex items-center justify-center gap-2"
                      >
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${lmk.mapQuery}`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <MapPin className="h-3.5 w-3.5 text-primary" />
                          View Map Location
                        </a>
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* TAB 5: VENDOR REGISTRATION */}
            <TabsContent value="vendor" className="space-y-6">
              <Card className="max-w-xl mx-auto p-6 border-gold/30 shadow-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15 text-primary">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold">Register as an Approved Artisan / Vendor</h3>
                    <p className="text-xs text-muted-foreground">
                      FR-MKT-01: Vendors register and undergo approval by Palace Admins before listing crafts or tours.
                    </p>
                  </div>
                </div>

                {vendorSubmitted ? (
                  <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-3">
                    <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
                    <h4 className="font-display text-lg font-bold text-emerald-800 dark:text-emerald-300">
                      Vendor Application Submitted
                    </h4>
                    <p className="text-xs text-emerald-700 dark:text-emerald-400">
                      Your vendor registration request has been submitted for review. Once approved by a Palace Admin, you will receive access to create craft listings.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleVendorApply} className="space-y-4">
                    <div>
                      <Label htmlFor="bizName">Business / Brand Name</Label>
                      <Input
                        id="bizName"
                        required
                        value={vendorBusinessName}
                        onChange={(e) => setVendorBusinessName(e.target.value)}
                        placeholder="e.g., Ife Royal Coral & Bronze Studio"
                      />
                    </div>

                    <div>
                      <Label htmlFor="vCategory">Craft or Service Specialty</Label>
                      <Select value={vendorCategory} onValueChange={setVendorCategory}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="textiles">Adire & Textile Weaving</SelectItem>
                          <SelectItem value="crafts">Chieftaincy Beadwork & Coral</SelectItem>
                          <SelectItem value="sculpture">Bronze Metallurgy & Carvings</SelectItem>
                          <SelectItem value="tours">Cultural Tour Guiding</SelectItem>
                          <SelectItem value="services">Local Business & Culinary</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="vQuarter">Quarter / Location in Ile-Ife</Label>
                      <Input id="vQuarter" required placeholder="e.g., Ilode Quarter, Ile-Ife" />
                    </div>

                    <div>
                      <Label htmlFor="vPhone">Contact Phone Number</Label>
                      <Input id="vPhone" required placeholder="+234 800 000 0000" />
                    </div>

                    <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold">
                      <Send className="mr-2 h-4 w-4" />
                      Submit Vendor Application for Approval
                    </Button>
                  </form>
                )}
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* SHOPPING CART DRAWER / MODAL */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-end bg-black/60 backdrop-blur-sm p-4 sm:p-6">
          <Card className="relative h-full max-h-[90vh] w-full max-w-md border-gold/30 shadow-2xl p-6 bg-card flex flex-col justify-between overflow-y-auto">
            <div>
              <div className="flex items-center justify-between mb-6 pb-3 border-b border-border">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-primary" />
                  <h3 className="font-display text-xl font-bold">{t('mkt.cart.title')}</h3>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setIsCartOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>

              {checkoutSuccessMsg ? (
                <div className="text-center py-8 space-y-3">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                  <h4 className="font-display text-lg font-bold">Order Confirmed via Webhook</h4>
                  <p className="text-xs text-muted-foreground">Order Reference: <strong>{checkoutSuccessMsg}</strong></p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    Order notifications sent to vendor and buyer.
                  </p>
                  <Button className="w-full mt-4" onClick={() => { setCheckoutSuccessMsg(null); setIsCartOpen(false); }}>
                    Continue Shopping
                  </Button>
                </div>
              ) : cartItems.length === 0 ? (
                <p className="text-center text-muted-foreground text-sm py-12">{t('mkt.cart.empty')}</p>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.product.id} className="flex items-center gap-3 border-b border-border/40 pb-3">
                      <img src={item.product.image} alt={item.product.title[language]} className="h-12 w-12 rounded object-cover" />
                      <div className="flex-1 text-xs">
                        <p className="font-bold line-clamp-1">{item.product.title[language]}</p>
                        <p className="text-primary font-semibold">{formatCurrency(item.product.price)}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateCartQty(item.product.id, item.quantity - 1)}>
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                        <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => updateCartQty(item.product.id, item.quantity + 1)}>
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => removeFromCart(item.product.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!checkoutSuccessMsg && cartItems.length > 0 && (
              <div className="border-t border-border pt-4 mt-6 space-y-4">
                <div className="flex justify-between font-display text-lg font-bold">
                  <span>Total Amount</span>
                  <span className="text-primary">{formatCurrency(cartTotal)}</span>
                </div>
                <Button className="w-full bg-gradient-to-r from-primary to-gold text-primary-foreground h-11" onClick={handleCheckoutCart}>
                  {t('mkt.cart.checkout')} ({formatCurrency(cartTotal)})
                </Button>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TOUR BOOKING MODAL */}
      {selectedTour && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <Card className="relative w-full max-w-lg border-gold/40 shadow-2xl p-6 bg-card">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-3 top-3 text-muted-foreground hover:text-foreground"
              onClick={() => setSelectedTour(null)}
            >
              <X className="h-5 w-5" />
            </Button>

            <h3 className="font-display text-xl font-bold mb-2">{selectedTour.title[language]}</h3>
            <p className="text-xs text-muted-foreground mb-4">
              Guide: <strong>{selectedTour.guideName}</strong> • {selectedTour.duration[language]}
            </p>

            {tourBookedSuccess ? (
              <div className="space-y-4 text-center py-6">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <h4 className="font-display text-lg font-bold">Tour Booking Confirmed!</h4>
                <p className="text-xs text-muted-foreground">
                  Your reservation reference is <strong>TUR-2026-{Math.floor(10000 + Math.random() * 90000)}</strong>. Meeting location: {selectedTour.meetingPoint[language]}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleBookTourSubmit} className="space-y-4">
                <div>
                  <Label>Select Tour Date</Label>
                  <Select value={tourDate} onValueChange={setTourDate}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {selectedTour.availableDates.map((d) => (
                        <SelectItem key={d} value={d}>
                          {d}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="guests">Group Size / Guests</Label>
                  <Input
                    id="guests"
                    type="number"
                    min={1}
                    max={selectedTour.capacityPerSlot - selectedTour.bookedCount}
                    value={tourGuests}
                    onChange={(e) => setTourGuests(Number(e.target.value))}
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Max available: {selectedTour.capacityPerSlot - selectedTour.bookedCount} slots
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-muted/40 border border-border flex items-center justify-between">
                  <span className="text-xs font-semibold">Total Price</span>
                  <span className="font-display text-lg font-bold text-primary">
                    {formatCurrency(selectedTour.pricePerPerson * tourGuests)}
                  </span>
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold">
                  Confirm Tour Booking & Pay Online
                </Button>
              </form>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
