'use client';

import { HeroBackdrop } from '@/components/hero-backdrop';

import { ifeImages } from '@/lib/ife-theme';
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
  ShieldCheck,
  PackagePlus,
  Bell,
  Sliders,
  DollarSign,
  Building,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/components/language-provider';
import { useAuth } from '@/components/auth-provider';
import { quarters } from '@/lib/data';
import { useMarketplace } from '@/components/marketplace-provider';
import type { Product, Tour, LocalBusiness, Landmark, OrderStatus, ProductCategory } from '@/lib/marketplace-store';

function formatCurrency(amount: number) {
  return `₦${amount.toLocaleString()}`;
}

export default function MarketplacePage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const {
    vendors,
    approvedVendors,
    pendingVendors,
    products,
    orders,
    tours,
    tourBookings,
    businesses,
    approvedBusinesses,
    pendingBusinesses,
    landmarks,
    levyConfig,
    registerVendor,
    approveVendor,
    addProduct,
    createOrder,
    updateOrderStatus,
    addTour,
    bookTour,
    registerBusiness,
    approveBusiness,
    updateLevyConfig,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState('products');

  // Role checks
  const isPalaceAdmin = user?.role === 'PALACE_ADMIN';
  const isVendor = approvedVendors.some((v) => v.email === user?.email);
  const userVendorRecord = vendors.find((v) => v.email === user?.email);

  // Products & Shopping Cart state
  const [productCategory, setProductCategory] = useState<string>('all');
  const [cartItems, setCartItems] = useState<{ product: Product; quantity: number }[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [buyerEmail, setBuyerEmail] = useState(user?.email || '');
  const [buyerPhone, setBuyerPhone] = useState(user?.phone || '');
  const [checkoutSuccessOrder, setCheckoutSuccessOrder] = useState<string | null>(null);
  const [stockErrorMessage, setStockErrorMessage] = useState<string | null>(null);

  // Business Directory search & submit state
  const [bizSearch, setBizSearch] = useState('');
  const [newBizName, setNewBizName] = useState('');
  const [newBizCatEn, setNewBizCatEn] = useState('');
  const [newBizCatYo, setNewBizCatYo] = useState('');
  const [newBizQuarterEn, setNewBizQuarterEn] = useState('Iremo Quarter');
  const [newBizQuarterYo, setNewBizQuarterYo] = useState('Àdúgbò Iremo');
  const [newBizAddressEn, setNewBizAddressEn] = useState('');
  const [newBizAddressYo, setNewBizAddressYo] = useState('');
  const [newBizPhone, setNewBizPhone] = useState('');
  const [newBizHoursEn, setNewBizHoursEn] = useState('8:00 AM – 6:00 PM Daily');
  const [newBizHoursYo, setNewBizHoursYo] = useState('8:00 AM – 6:00 PM Lójojúmọ́');
  const [newBizDescEn, setNewBizDescEn] = useState('');
  const [newBizDescYo, setNewBizDescYo] = useState('');
  const [bizSubmittedMsg, setBizSubmittedMsg] = useState(false);

  // Tour Booking modal state
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);
  const [tourDate, setTourDate] = useState('');
  const [tourGuests, setTourGuests] = useState(1);
  const [tourCustomerName, setTourCustomerName] = useState(user?.name || '');
  const [tourCustomerEmail, setTourCustomerEmail] = useState(user?.email || '');
  const [tourCustomerPhone, setTourCustomerPhone] = useState(user?.phone || '');
  const [tourBookedSuccess, setTourBookedSuccess] = useState(false);
  const [tourCapacityError, setTourCapacityError] = useState<string | null>(null);

  // Add Tour Form state (Admin/Vendor)
  const [newTourTitleEn, setNewTourTitleEn] = useState('');
  const [newTourTitleYo, setNewTourTitleYo] = useState('');
  const [newTourDescEn, setNewTourDescEn] = useState('');
  const [newTourDescYo, setNewTourDescYo] = useState('');
  const [newTourGuide, setNewTourGuide] = useState('');
  const [newTourDurationEn, setNewTourDurationEn] = useState('3 Hours');
  const [newTourDurationYo, setNewTourDurationYo] = useState('Wákàti 3');
  const [newTourPrice, setNewTourPrice] = useState(15000);
  const [newTourCapacity, setNewTourCapacity] = useState(15);
  const [newTourMeetingEn, setNewTourMeetingEn] = useState('');
  const [newTourMeetingYo, setNewTourMeetingYo] = useState('');
  const [newTourDates, setNewTourDates] = useState('2026-11-10, 2026-11-17, 2026-11-24');
  const [tourAddedMsg, setTourAddedMsg] = useState(false);

  // Vendor Application form state
  const [vBizNameEn, setVBizNameEn] = useState('');
  const [vBizNameYo, setVBizNameYo] = useState('');
  const [vOwnerName, setVOwnerName] = useState(user?.name || '');
  const [vEmail, setVEmail] = useState(user?.email || '');
  const [vPhone, setVPhone] = useState(user?.phone || '');
  const [vQuarterEn, setVQuarterEn] = useState('Iremo Quarter');
  const [vQuarterYo, setVQuarterYo] = useState('Àdúgbò Iremo');
  const [vCategory, setVCategory] = useState<'crafts' | 'textiles' | 'sculpture' | 'tours' | 'services'>('crafts');
  const [vendorSubmitted, setVendorSubmitted] = useState(false);

  // Vendor Create Product Listing state
  const [pTitleEn, setPTitleEn] = useState('');
  const [pTitleYo, setPTitleYo] = useState('');
  const [pDescEn, setPDescEn] = useState('');
  const [pDescYo, setPDescYo] = useState('');
  const [pPrice, setPPrice] = useState(25000);
  const [pCategory, setPCategory] = useState<ProductCategory>('adire');
  const [pStock, setPStock] = useState(10);
  const [productAddedMsg, setProductAddedMsg] = useState(false);

  // Commission/Levy Admin state
  const [levyEnabled, setLevyEnabled] = useState(levyConfig.enabled);
  const [levyPct, setLevyPct] = useState(levyConfig.percentage);
  const [levyUpdatedMsg, setLevyUpdatedMsg] = useState(false);

  // Cart operations
  const addToCart = (product: Product) => {
    setStockErrorMessage(null);
    if (product.stock <= 0) {
      setStockErrorMessage(`"${product.title[language]}" is out of stock.`);
      setIsCartOpen(true);
      return;
    }

    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          setStockErrorMessage(`Out of stock: Only ${product.stock} items available for "${product.title[language]}".`);
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setStockErrorMessage(null);
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQty = (productId: string, qty: number) => {
    setStockErrorMessage(null);
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    const itemToUpdate = cartItems.find((ci) => ci.product.id === productId);
    if (itemToUpdate && qty > itemToUpdate.product.stock) {
      setStockErrorMessage(`Out of stock: Only ${itemToUpdate.product.stock} items available for "${itemToUpdate.product.title[language]}".`);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, quantity: qty } : item))
    );
  };

  const cartSubtotal = cartItems.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const communityLevyAmount = levyConfig.enabled ? Math.round((cartSubtotal * levyConfig.percentage) / 100) : 0;
  const cartTotal = cartSubtotal + communityLevyAmount;

  const handleCheckoutCart = (e: React.FormEvent) => {
    e.preventDefault();
    if (cartItems.length === 0) return;

    const formattedItems = cartItems.map((ci) => ({
      productId: ci.product.id,
      productTitle: ci.product.title.en,
      vendorId: ci.product.vendorId,
      vendorName: ci.product.vendorName,
      price: ci.product.price,
      quantity: ci.quantity,
    }));

    const newOrder = createOrder({
      buyerName: buyerName || 'Ile-Ife Buyer',
      buyerEmail: buyerEmail || 'buyer@ile-ife.example',
      buyerPhone: buyerPhone || '+234 800 000 0000',
      items: formattedItems,
    });

    setCheckoutSuccessOrder(newOrder.id);
    setCartItems([]);
  };

  // Filtered products
  const filteredProducts = products.filter((p) =>
    productCategory === 'all' ? true : p.category === productCategory
  );

  // Filtered businesses
  const filteredBusinesses = approvedBusinesses.filter(
    (b) =>
      b.name.toLowerCase().includes(bizSearch.toLowerCase()) ||
      b.category[language].toLowerCase().includes(bizSearch.toLowerCase()) ||
      b.quarter[language].toLowerCase().includes(bizSearch.toLowerCase())
  );

  // Tour booking handler
  const handleBookTourSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTourCapacityError(null);
    if (!selectedTour) return;

    const remainingSlots = Math.max(0, selectedTour.capacityPerSlot - selectedTour.bookedCount);
    if (tourGuests > remainingSlots) {
      setTourCapacityError(`Group size exceeds capacity! Only ${remainingSlots} places left for this tour date.`);
      return;
    }

    bookTour({
      tourId: selectedTour.id,
      customerName: tourCustomerName || 'Guest Tourist',
      customerEmail: tourCustomerEmail || 'tourist@ile-ife.example',
      customerPhone: tourCustomerPhone || '+234 800 000 0000',
      date: tourDate,
      guestsCount: tourGuests,
    });

    setTourBookedSuccess(true);
  };

  // Admin / Vendor Create Tour handler
  const handleAddTour = (e: React.FormEvent) => {
    e.preventDefault();
    addTour({
      title: { en: newTourTitleEn, yo: newTourTitleYo || newTourTitleEn },
      description: { en: newTourDescEn, yo: newTourDescYo || newTourDescEn },
      guideName: newTourGuide || 'Palace Cultural Guide',
      duration: { en: newTourDurationEn, yo: newTourDurationYo },
      pricePerPerson: Number(newTourPrice),
      currency: 'NGN',
      capacityPerSlot: Number(newTourCapacity),
      meetingPoint: { en: newTourMeetingEn, yo: newTourMeetingYo || newTourMeetingEn },
      image: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      availableDates: newTourDates.split(',').map((d) => d.trim()),
    });

    setTourAddedMsg(true);
    setTimeout(() => setTourAddedMsg(false), 4000);
    setNewTourTitleEn('');
    setNewTourDescEn('');
    setNewTourMeetingEn('');
  };

  // Vendor application submission
  const handleVendorApply = (e: React.FormEvent) => {
    e.preventDefault();
    registerVendor({
      businessName: { en: vBizNameEn, yo: vBizNameYo || vBizNameEn },
      ownerName: vOwnerName || 'Ile-Ife Vendor',
      email: vEmail || 'vendor@ile-ife.example',
      phone: vPhone || '+234 800 000 0000',
      quarter: { en: vQuarterEn, yo: vQuarterYo },
      category: vCategory,
      image: 'https://images.pexels.com/photos/34752663/pexels-photo-34752663.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    });

    setVendorSubmitted(true);
    setTimeout(() => {
      setVendorSubmitted(false);
      setVBizNameEn('');
    }, 4000);
  };

  // Vendor Create Product Listing handler
  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const vendorNameStr = userVendorRecord ? userVendorRecord.businessName[language] : 'Verified Ile-Ife Vendor';
    const vendorIdStr = userVendorRecord ? userVendorRecord.id : 'vnd-01';

    addProduct({
      vendorId: vendorIdStr,
      vendorName: vendorNameStr,
      title: { en: pTitleEn, yo: pTitleYo || pTitleEn },
      description: { en: pDescEn, yo: pDescYo || pDescEn },
      price: Number(pPrice),
      currency: 'NGN',
      category: pCategory,
      image: 'https://images.pexels.com/photos/38223531/pexels-photo-38223531.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
      stock: Number(pStock),
      featured: true,
    });

    setProductAddedMsg(true);
    setTimeout(() => setProductAddedMsg(false), 4000);
    setPTitleEn('');
    setPDescEn('');
  };

  // Directory submission handler
  const handleRegisterBusiness = (e: React.FormEvent) => {
    e.preventDefault();
    registerBusiness({
      name: newBizName,
      category: { en: newBizCatEn, yo: newBizCatYo || newBizCatEn },
      quarter: { en: newBizQuarterEn, yo: newBizQuarterYo },
      address: { en: newBizAddressEn, yo: newBizAddressYo || newBizAddressEn },
      phone: newBizPhone,
      hours: { en: newBizHoursEn, yo: newBizHoursYo },
      description: { en: newBizDescEn, yo: newBizDescYo || newBizDescEn },
      image: 'https://images.pexels.com/photos/38192540/pexels-photo-38192540.jpeg?auto=compress&cs=tinysrgb&h=650&w=940',
    });

    setBizSubmittedMsg(true);
    setTimeout(() => setBizSubmittedMsg(false), 4000);
    setNewBizName('');
    setNewBizCatEn('');
    setNewBizAddressEn('');
    setNewBizPhone('');
    setNewBizDescEn('');
  };

  // Levy Config Handler
  const handleUpdateLevy = (e: React.FormEvent) => {
    e.preventDefault();
    updateLevyConfig({
      enabled: levyEnabled,
      percentage: Number(levyPct),
    });
    setLevyUpdatedMsg(true);
    setTimeout(() => setLevyUpdatedMsg(false), 3000);
  };

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="hero-section relative min-h-[40vh] overflow-hidden">
        <HeroBackdrop src={ifeImages.oduduwa} alt="Oduduwa statue in Ile-Ife" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 pt-12 lg:px-8">
          <Badge className="mb-4 w-fit border-[#d6b86e] bg-[#10382a] text-[#f7e4b3] hover:bg-[#10382a]">
            <ShoppingBag className="mr-1.5 h-3.5 w-3.5" />
            {language === 'en' ? 'Crafts, Tourism & Local Businesses' : 'Ọjà Ọnà, Ìrìn-Àjò & Oníṣẹ́'}
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {t('mkt.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white">{t('mkt.subtitle')}</p>
        </div>
      </section>

      {/* Main Tabs Container */}
      <section className="container mx-auto px-4 py-12 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="min-w-0 w-full">
            <div className="mb-8 flex min-w-0 flex-col gap-4">
              <TabsList aria-label={language === 'en' ? 'Marketplace & Tourism' : 'Ọjà àti Ìrìn-àjò'} className={`grid h-auto w-full min-w-0 grid-cols-1 items-stretch gap-3 bg-muted/60 p-3 min-[360px]:grid-cols-2 lg:grid-cols-3 ${isPalaceAdmin ? '2xl:grid-cols-6' : 'xl:grid-cols-5'}`}>
                <TabsTrigger value="products" className="flex min-h-[3.75rem] min-w-0 items-center justify-start gap-3 whitespace-normal px-3 py-3 text-left leading-snug">
                  <ShoppingBag className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 break-words">{t('mkt.tab.products')}</span>
                </TabsTrigger>
                <TabsTrigger value="tours" className="flex min-h-[3.75rem] min-w-0 items-center justify-start gap-3 whitespace-normal px-3 py-3 text-left leading-snug">
                  <Compass className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 break-words">{t('mkt.tab.tours')}</span>
                </TabsTrigger>
                <TabsTrigger value="directory" className="flex min-h-[3.75rem] min-w-0 items-center justify-start gap-3 whitespace-normal px-3 py-3 text-left leading-snug">
                  <Store className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 break-words">{t('mkt.tab.directory')}</span>
                </TabsTrigger>
                <TabsTrigger value="landmarks" className="flex min-h-[3.75rem] min-w-0 items-center justify-start gap-3 whitespace-normal px-3 py-3 text-left leading-snug">
                  <MapPin className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 break-words">{t('mkt.tab.landmarks')}</span>
                </TabsTrigger>
                <TabsTrigger value="vendor" className="flex min-h-[3.75rem] min-w-0 items-center justify-start gap-3 whitespace-normal px-3 py-3 text-left leading-snug">
                  <Sparkles className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 break-words">{t('mkt.tab.vendor')}</span>
                </TabsTrigger>
                {isPalaceAdmin && (
                  <TabsTrigger value="admin" className="flex min-h-[3.75rem] min-w-0 items-center justify-start gap-3 whitespace-normal px-3 py-3 text-left leading-snug">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-rose-500" />
                    <span className="min-w-0 break-words">Admin & Levy</span>
                  </TabsTrigger>
                )}
              </TabsList>

              {/* Shopping Cart Button */}
              <Button
                variant="outline"
                className="relative flex shrink-0 items-center gap-2 self-end border-gold/40"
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

            {/* TAB 1: CRAFTS & TEXTILES CATALOG (FR-MKT-02, FR-MKT-03) */}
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
                  <Card
                    key={product.id}
                    className="group overflow-hidden border-border/60 shadow-md transition-all hover:border-gold/40 hover:shadow-xl flex flex-col justify-between"
                  >
                    <div>
                      <div className="relative aspect-square overflow-hidden bg-muted">
                        <img
                          src={product.image}
                          alt={product.title[language]}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        {product.featured && (
                          <div className="absolute top-3 left-3">
                            <Badge className="bg-gold text-gold-foreground">FEATURED</Badge>
                          </div>
                        )}
                      </div>

                      <div className="p-4">
                        <p className="text-xs text-muted-foreground font-medium">{product.vendorName}</p>
                        <h3 className="font-display text-base font-bold leading-tight mt-1">
                          {product.title[language]}
                        </h3>
                        <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                          {product.description[language]}
                        </p>
                      </div>
                    </div>

                    <div className="p-4 border-t border-border/40 flex items-center justify-between">
                      <div>
                        <p className="font-display text-base font-bold text-primary">{formatCurrency(product.price)}</p>
                        <p className="text-[10px] text-muted-foreground">
                          {product.stock > 0
                            ? `${product.stock} ${t('mkt.products.stock')}`
                            : t('mkt.products.outOfStock')}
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

            {/* TAB 2: GUIDED TOURS & EXPERIENCES (FR-MKT-05) */}
            <TabsContent value="tours" className="space-y-6">
              {(isPalaceAdmin || isVendor) && (
                <Card className="p-6 border-gold/30 shadow-md mb-6 bg-muted/20">
                  <div className="flex items-center gap-2 mb-4">
                    <Compass className="h-5 w-5 text-primary" />
                    <h3 className="font-display text-lg font-bold">Add Tour / Cultural Experience Slot</h3>
                  </div>

                  {tourAddedMsg ? (
                    <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                      New cultural tour slot created and published successfully!
                    </div>
                  ) : (
                    <form onSubmit={handleAddTour} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                      <div>
                        <Label>Tour Title (English)</Label>
                        <Input
                          required
                          value={newTourTitleEn}
                          onChange={(e) => setNewTourTitleEn(e.target.value)}
                          placeholder="e.g., Sacred Opa Oranmiyan Pilgrimage"
                        />
                      </div>
                      <div>
                        <Label>Tour Title (Yorùbá)</Label>
                        <Input
                          value={newTourTitleYo}
                          onChange={(e) => setNewTourTitleYo(e.target.value)}
                          placeholder="e.g., Ìrìn-Àjò Ọ̀pá Ọ̀rànmíyàn"
                        />
                      </div>
                      <div>
                        <Label>Guide Name</Label>
                        <Input
                          required
                          value={newTourGuide}
                          onChange={(e) => setNewTourGuide(e.target.value)}
                          placeholder="e.g., High Chief Historian Olabisi"
                        />
                      </div>
                      <div>
                        <Label>Price per Person (₦)</Label>
                        <Input
                          type="number"
                          required
                          value={newTourPrice}
                          onChange={(e) => setNewTourPrice(Number(e.target.value))}
                        />
                      </div>
                      <div>
                        <Label>Slot Capacity</Label>
                        <Input
                          type="number"
                          required
                          value={newTourCapacity}
                          onChange={(e) => setNewTourCapacity(Number(e.target.value))}
                        />
                      </div>
                      <div>
                        <Label>Meeting Point</Label>
                        <Input
                          required
                          value={newTourMeetingEn}
                          onChange={(e) => setNewTourMeetingEn(e.target.value)}
                          placeholder="e.g., Ooni’s Palace Gate"
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3">
                        <Label>Available Dates (Comma Separated)</Label>
                        <Input
                          required
                          value={newTourDates}
                          onChange={(e) => setNewTourDates(e.target.value)}
                          placeholder="2026-11-10, 2026-11-17"
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3">
                        <Label>Description</Label>
                        <Textarea
                          required
                          value={newTourDescEn}
                          onChange={(e) => setNewTourDescEn(e.target.value)}
                          placeholder="Full tour narrative and itinerary details..."
                          rows={2}
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3">
                        <Button type="submit" className="bg-primary text-primary-foreground">
                          Publish Tour Slot
                        </Button>
                      </div>
                    </form>
                  )}
                </Card>
              )}

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {tours.map((tour) => (
                  <Card key={tour.id} className="overflow-hidden border-border/60 shadow-lg flex flex-col justify-between">
                    <div>
                      <div className="relative aspect-video overflow-hidden">
                        <img src={tour.image} alt={tour.title[language]} className="h-full w-full object-cover" loading="lazy" />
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
                              {Math.max(0, tour.capacityPerSlot - tour.bookedCount)} places left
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
                        disabled={tour.capacityPerSlot <= tour.bookedCount}
                        onClick={() => {
                          setSelectedTour(tour);
                          setTourDate(tour.availableDates[0] || '2026-11-10');
                          setTourGuests(1);
                          setTourCapacityError(null);
                          setTourBookedSuccess(false);
                        }}
                      >
                        {tour.capacityPerSlot <= tour.bookedCount ? 'Fully Booked' : t('mkt.tours.bookBtn')}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* TAB 3: LOCAL BUSINESS DIRECTORY (FR-MKT-07) */}
            <TabsContent value="directory" className="space-y-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="relative max-w-md w-full">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder={t('mkt.directory.search')}
                    value={bizSearch}
                    onChange={(e) => setBizSearch(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              {/* Submit New Business Form */}
              <Card className="p-6 border-gold/30 shadow-md">
                <div className="flex items-center gap-2 mb-4">
                  <Building className="h-5 w-5 text-primary" />
                  <h3 className="font-display text-lg font-bold">List Your Local Business (Requires Approval)</h3>
                </div>

                {bizSubmittedMsg ? (
                  <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-sm font-semibold flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    Business listing submitted! It will appear in the directory once approved by an Admin.
                  </div>
                ) : (
                  <form onSubmit={handleRegisterBusiness} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
                    <div>
                      <Label>Business Name</Label>
                      <Input
                        required
                        value={newBizName}
                        onChange={(e) => setNewBizName(e.target.value)}
                        placeholder="e.g., Olokun Heritage Suites"
                      />
                    </div>
                    <div>
                      <Label>Category (English)</Label>
                      <Input
                        required
                        value={newBizCatEn}
                        onChange={(e) => setNewBizCatEn(e.target.value)}
                        placeholder="e.g., Hospitality & Hotels"
                      />
                    </div>
                    <div>
                      <Label>Category (Yorùbá)</Label>
                      <Input
                        value={newBizCatYo}
                        onChange={(e) => setNewBizCatYo(e.target.value)}
                        placeholder="e.g., Ilé Ìsora"
                      />
                    </div>
                    <div>
                      <Label>Quarter Location</Label>
                      <Select value={newBizQuarterEn} onValueChange={setNewBizQuarterEn}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {quarters.map((q) => <SelectItem key={q.id} value={q.name.en}>{q.name[language]}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Street Address</Label>
                      <Input
                        required
                        value={newBizAddressEn}
                        onChange={(e) => setNewBizAddressEn(e.target.value)}
                        placeholder="e.g., 12 Opa Oranmiyan Way, Moore"
                      />
                    </div>
                    <div>
                      <Label>Phone Number</Label>
                      <Input
                        required
                        value={newBizPhone}
                        onChange={(e) => setNewBizPhone(e.target.value)}
                        placeholder="+234 800 000 0000"
                      />
                    </div>
                    <div>
                      <Label>Operating Hours</Label>
                      <Input
                        required
                        value={newBizHoursEn}
                        onChange={(e) => setNewBizHoursEn(e.target.value)}
                        placeholder="8:00 AM – 8:00 PM Daily"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <Label>Short Description</Label>
                      <Input
                        required
                        value={newBizDescEn}
                        onChange={(e) => setNewBizDescEn(e.target.value)}
                        placeholder="Services offered and facilities..."
                      />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <Button type="submit" className="bg-gradient-to-r from-primary to-gold text-primary-foreground">
                        Submit Business Listing for Review
                      </Button>
                    </div>
                  </form>
                )}
              </Card>

              {/* Directory Grid */}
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

            {/* TAB 4: SACRED LANDMARKS & SHRINES (FR-MKT-08) */}
            <TabsContent value="landmarks" className="space-y-6">
              <div>
                <h2 className="font-display text-2xl font-bold">{t('mkt.landmarks.title')}</h2>
                <p className="text-sm text-muted-foreground">
                  Sacred shrines, cultural monuments, and landmarks of Ile-Ife with geographic locations and photos.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {landmarks.map((lmk) => (
                  <Card key={lmk.id} className="overflow-hidden border-border/60 shadow-md flex flex-col justify-between">
                    <div>
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <img src={lmk.image} alt={lmk.name[language]} className="h-full w-full object-cover" loading="lazy" />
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

            {/* TAB 5: VENDOR PORTAL & REGISTRATION (US-19, FR-MKT-01, FR-MKT-02, FR-MKT-04) */}
            <TabsContent value="vendor" className="space-y-8">
              {/* Pending Vendor Status Alert (US-19) */}
              {userVendorRecord && !userVendorRecord.approved && (
                <div className="max-w-xl mx-auto p-4 rounded-xl border border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-200 text-xs space-y-1">
                  <p className="font-bold flex items-center gap-2">
                    <Clock className="h-4 w-4 text-amber-600" />
                    Vendor Application Pending Approval
                  </p>
                  <p>
                    Your vendor application for <strong>{userVendorRecord.businessName[language]}</strong> is currently being reviewed by Palace Admins. You cannot list items until approved.
                  </p>
                </div>
              )}

              {/* Vendor Registration Form */}
              <Card className="max-w-xl mx-auto p-6 border-gold/30 shadow-xl">
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/15 text-primary">
                    <Sparkles className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-bold">Register as an Approved Artisan / Vendor</h3>
                    <p className="text-xs text-muted-foreground">
                      US-19 / FR-MKT-01: Vendors register and undergo approval by Palace Admins before listing crafts for sale.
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
                      Your vendor application is pending review. Once approved, your listings go live to buyers beyond the town.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleVendorApply} className="space-y-4 text-xs">
                    <div>
                      <Label htmlFor="vBizNameEn">Business / Brand Name (English)</Label>
                      <Input
                        id="vBizNameEn"
                        required
                        value={vBizNameEn}
                        onChange={(e) => setVBizNameEn(e.target.value)}
                        placeholder="e.g., Ile-Ife Royal Coral & Bronze Studio"
                      />
                    </div>

                    <div>
                      <Label htmlFor="vBizNameYo">Business / Brand Name (Yorùbá)</Label>
                      <Input
                        id="vBizNameYo"
                        value={vBizNameYo}
                        onChange={(e) => setVBizNameYo(e.target.value)}
                        placeholder="e.g., Ilé Ìlẹ̀kẹ̀ & Idẹ ti Ifẹ̀"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label htmlFor="vOwner">Owner Name</Label>
                        <Input
                          id="vOwner"
                          required
                          value={vOwnerName}
                          onChange={(e) => setVOwnerName(e.target.value)}
                        />
                      </div>
                      <div>
                        <Label htmlFor="vEmail">Email Address</Label>
                        <Input
                          id="vEmail"
                          type="email"
                          required
                          value={vEmail}
                          onChange={(e) => setVEmail(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="vCategory">Craft or Service Specialty</Label>
                      <Select value={vCategory} onValueChange={(val: any) => setVCategory(val)}>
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
                      <Input
                        id="vQuarter"
                        required
                        value={vQuarterEn}
                        onChange={(e) => setVQuarterEn(e.target.value)}
                        placeholder="e.g., Iremo Quarter, Ile-Ife"
                      />
                    </div>

                    <div>
                      <Label htmlFor="vPhone">Contact Phone Number</Label>
                      <Input
                        id="vPhone"
                        required
                        value={vPhone}
                        onChange={(e) => setVPhone(e.target.value)}
                        placeholder="+234 800 000 0000"
                      />
                    </div>

                    <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold text-primary-foreground h-10">
                      <Send className="mr-2 h-4 w-4" />
                      Submit Vendor Application for Approval
                    </Button>
                  </form>
                )}
              </Card>

              {/* APPROVED VENDOR DASHBOARD: Create Product Listing & Order Notifications (FR-MKT-02, FR-MKT-04) */}
              {(isVendor || isPalaceAdmin) && (
                <div className="space-y-6 pt-6 border-t border-border">
                  <div className="flex items-center gap-2">
                    <PackagePlus className="h-6 w-6 text-primary" />
                    <div>
                      <h3 className="font-display text-xl font-bold">Approved Vendor Console & Order Notifications</h3>
                      <p className="text-xs text-muted-foreground">
                        FR-MKT-02: Create product listings • FR-MKT-04: View order notifications and update delivery status.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Create Product Listing Form */}
                    <Card className="p-6 border-gold/30 shadow-md">
                      <h4 className="font-display text-base font-bold mb-4 flex items-center gap-2">
                        <Plus className="h-4 w-4 text-primary" />
                        Create New Craft Listing (Photos, Price & Stock)
                      </h4>

                      {productAddedMsg ? (
                        <div className="p-4 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          Craft product listing added to marketplace live catalog!
                        </div>
                      ) : (
                        <form onSubmit={handleAddProduct} className="space-y-3 text-xs">
                          <div>
                            <Label>Product Title (English)</Label>
                            <Input
                              required
                              value={pTitleEn}
                              onChange={(e) => setPTitleEn(e.target.value)}
                              placeholder="e.g., Hand-carved Ife Bronze Head Sculpture"
                            />
                          </div>

                          <div>
                            <Label>Product Title (Yorùbá)</Label>
                            <Input
                              value={pTitleYo}
                              onChange={(e) => setPTitleYo(e.target.value)}
                              placeholder="e.g., Àwòrán Ifẹ̀ ti Igi"
                            />
                          </div>

                          <div className="grid grid-cols-3 gap-2">
                            <div>
                              <Label>Price (₦)</Label>
                              <Input
                                type="number"
                                required
                                value={pPrice}
                                onChange={(e) => setPPrice(Number(e.target.value))}
                              />
                            </div>
                            <div>
                              <Label>Category</Label>
                              <Select value={pCategory} onValueChange={(v: any) => setPCategory(v)}>
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="adire">Adire Fabric</SelectItem>
                                  <SelectItem value="beadwork">Beadwork</SelectItem>
                                  <SelectItem value="bronze">Bronze Cast</SelectItem>
                                  <SelectItem value="carving">Wood Carving</SelectItem>
                                  <SelectItem value="souvenir">Souvenir</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>Stock Qty</Label>
                              <Input
                                type="number"
                                required
                                value={pStock}
                                onChange={(e) => setPStock(Number(e.target.value))}
                              />
                            </div>
                          </div>

                          <div>
                            <Label>Description</Label>
                            <Textarea
                              required
                              value={pDescEn}
                              onChange={(e) => setPDescEn(e.target.value)}
                              placeholder="Describe materials, traditional craft techniques..."
                              rows={2}
                            />
                          </div>

                          <Button type="submit" className="w-full bg-primary text-primary-foreground">
                            Publish Listing to Marketplace
                          </Button>
                        </form>
                      )}
                    </Card>

                    {/* Vendor Order Notifications & Delivery Status Manager */}
                    <Card className="p-6 border-gold/30 shadow-md flex flex-col justify-between">
                      <div>
                        <h4 className="font-display text-base font-bold mb-4 flex items-center gap-2">
                          <Bell className="h-4 w-4 text-primary" />
                          Order Notifications & Delivery Tracking
                        </h4>

                        {orders.length === 0 ? (
                          <p className="text-xs text-muted-foreground text-center py-8">No order notifications yet.</p>
                        ) : (
                          <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1">
                            {orders.map((ord) => (
                              <div key={ord.id} className="p-3 rounded-xl border border-border/60 bg-muted/20 space-y-2 text-xs">
                                <div className="flex items-center justify-between">
                                  <strong className="font-mono text-primary">{ord.id}</strong>
                                  <Badge
                                    variant="outline"
                                    className={
                                      ord.status === 'DELIVERED'
                                        ? 'border-emerald-500/50 text-emerald-700 bg-emerald-50'
                                        : 'border-amber-500/50 text-amber-700 bg-amber-50'
                                    }
                                  >
                                    {ord.status}
                                  </Badge>
                                </div>

                                <p className="text-muted-foreground">
                                  Buyer: <strong>{ord.buyerName}</strong> ({ord.buyerPhone})
                                </p>

                                <div className="space-y-1 pl-2 border-l-2 border-gold/40 text-[11px]">
                                  {ord.items.map((it, idx) => (
                                    <div key={idx} className="flex justify-between">
                                      <span>
                                        {it.quantity}x {it.productTitle}
                                      </span>
                                      <span className="font-semibold">{formatCurrency(it.price * it.quantity)}</span>
                                    </div>
                                  ))}
                                </div>

                                <div className="pt-2 flex items-center justify-between border-t border-border/40">
                                  <span className="font-bold">Total: {formatCurrency(ord.totalAmount)}</span>
                                  <div className="flex items-center gap-1">
                                    <Label className="text-[10px]">Update Status:</Label>
                                    <Select
                                      value={ord.status}
                                      onValueChange={(s: OrderStatus) => updateOrderStatus(ord.id, s)}
                                    >
                                      <SelectTrigger className="h-7 w-28 text-[10px]">
                                        <SelectValue />
                                      </SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="PENDING">PENDING</SelectItem>
                                        <SelectItem value="PROCESSING">PROCESSING</SelectItem>
                                        <SelectItem value="SHIPPED">SHIPPED</SelectItem>
                                        <SelectItem value="DELIVERED">DELIVERED</SelectItem>
                                        <SelectItem value="CANCELLED">CANCELLED</SelectItem>
                                      </SelectContent>
                                    </Select>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </Card>
                  </div>
                </div>
              )}
            </TabsContent>

            {/* TAB 6: ADMIN CONTROL & COMMUNITY LEVY CONFIGURATION (FR-MKT-06, FR-MKT-01, FR-MKT-07) */}
            {isPalaceAdmin && (
              <TabsContent value="admin" className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Community Levy / Platform Commission Config (FR-MKT-06) */}
                  <Card className="p-6 border-gold/40 shadow-xl">
                    <div className="flex items-center gap-2 mb-4">
                      <DollarSign className="h-5 w-5 text-gold" />
                      <div>
                        <h3 className="font-display text-lg font-bold">{t('mkt.admin.levyTitle')}</h3>
                        <p className="text-xs text-muted-foreground">{t('mkt.admin.levyDesc')}</p>
                      </div>
                    </div>

                    {levyUpdatedMsg && (
                      <div className="p-3 mb-4 rounded-lg bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Community levy settings saved successfully!
                      </div>
                    )}

                    <form onSubmit={handleUpdateLevy} className="space-y-4 text-xs">
                      <div className="flex items-center justify-between p-3 rounded-lg border bg-muted/20">
                        <div>
                          <Label className="font-bold">Enable Community Levy on Checkout</Label>
                          <p className="text-[11px] text-muted-foreground">
                            Automatically add community levy percentage to customer orders.
                          </p>
                        </div>
                        <Switch checked={levyEnabled} onCheckedChange={setLevyEnabled} />
                      </div>

                      <div>
                        <Label>Levy / Commission Percentage (%)</Label>
                        <Input
                          type="number"
                          min={0}
                          max={25}
                          value={levyPct}
                          onChange={(e) => setLevyPct(Number(e.target.value))}
                        />
                        <p className="text-[10px] text-muted-foreground mt-1">
                          Current setting: {levyPct}% levy added to item subtotal during checkout.
                        </p>
                      </div>

                      <Button type="submit" className="bg-gradient-to-r from-primary to-gold text-primary-foreground w-full">
                        Save Levy Configuration
                      </Button>
                    </form>
                  </Card>

                  {/* Vendor Approval Queue (FR-MKT-01) */}
                  <Card className="p-6 border-gold/40 shadow-xl">
                    <h3 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
                      <ShieldCheck className="h-5 w-5 text-primary" />
                      Vendor Approval Queue ({pendingVendors.length} Pending)
                    </h3>

                    {pendingVendors.length === 0 ? (
                      <p className="text-xs text-muted-foreground py-6 text-center">No pending vendor applications.</p>
                    ) : (
                      <div className="space-y-3 max-h-[300px] overflow-y-auto">
                        {pendingVendors.map((v) => (
                          <div key={v.id} className="p-3 rounded-xl border border-border/60 bg-muted/20 text-xs space-y-2">
                            <div className="flex justify-between items-start">
                              <div>
                                <strong className="text-sm font-bold">{v.businessName[language]}</strong>
                                <p className="text-muted-foreground">{v.ownerName} • {v.quarter[language]}</p>
                                <p className="text-[11px] text-muted-foreground">{v.email} • {v.phone}</p>
                              </div>
                              <Badge className="bg-amber-500/20 text-amber-800 border-amber-300">PENDING</Badge>
                            </div>

                            <div className="flex gap-2 justify-end pt-2 border-t border-border/40">
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-xs text-destructive hover:bg-destructive/10"
                                onClick={() => approveVendor(v.id, false)}
                              >
                                Reject
                              </Button>
                              <Button
                                size="sm"
                                className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                                onClick={() => approveVendor(v.id, true)}
                              >
                                Approve Vendor
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                </div>

                {/* Business Directory Approval Queue (FR-MKT-07) */}
                <Card className="p-6 border-gold/40 shadow-xl">
                  <h3 className="font-display text-lg font-bold mb-4 flex items-center gap-2">
                    <Store className="h-5 w-5 text-primary" />
                    Local Business Directory Approval Queue ({pendingBusinesses.length} Pending)
                  </h3>

                  {pendingBusinesses.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-6 text-center">No pending business directory submissions.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {pendingBusinesses.map((b) => (
                        <div key={b.id} className="p-4 rounded-xl border border-border bg-muted/20 text-xs space-y-2">
                          <div className="flex justify-between items-start">
                            <div>
                              <strong className="text-sm font-bold">{b.name}</strong>
                              <p className="text-gold">{b.category[language]} • {b.quarter[language]}</p>
                              <p className="text-muted-foreground mt-1">{b.address[language]}</p>
                            </div>
                            <Badge className="bg-amber-500/20 text-amber-800 border-amber-300">PENDING</Badge>
                          </div>

                          <p className="text-muted-foreground line-clamp-2">{b.description[language]}</p>

                          <div className="flex gap-2 justify-end pt-2 border-t border-border/40">
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-xs text-destructive hover:bg-destructive/10"
                              onClick={() => approveBusiness(b.id, false)}
                            >
                              Reject
                            </Button>
                            <Button
                              size="sm"
                              className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                              onClick={() => approveBusiness(b.id, true)}
                            >
                              Approve Listing
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </section>

      {/* SHOPPING CART DRAWER / MODAL (FR-MKT-03) */}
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

              {stockErrorMessage && (
                <div className="mb-4 p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                  {stockErrorMessage}
                </div>
              )}

              {checkoutSuccessOrder ? (
                <div className="text-center py-8 space-y-3">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                  <h4 className="font-display text-lg font-bold">Order Confirmed by Webhook</h4>
                  <p className="text-xs text-muted-foreground">
                    Order Reference: <strong>{checkoutSuccessOrder}</strong>
                  </p>
                  <p className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    Payment confirmed via Paystack webhook! Both buyer and vendor have received notifications.
                  </p>
                  <Button
                    className="w-full mt-4"
                    onClick={() => {
                      setCheckoutSuccessOrder(null);
                      setIsCartOpen(false);
                    }}
                  >
                    Continue Shopping
                  </Button>
                </div>
              ) : cartItems.length === 0 ? (
                <p className="text-center text-muted-foreground text-sm py-12">{t('mkt.cart.empty')}</p>
              ) : (
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.product.id} className="flex items-center gap-3 border-b border-border/40 pb-3">
                      <img src={item.product.image} alt={item.product.title[language]} className="h-12 w-12 rounded object-cover" loading="lazy" />
                      <div className="flex-1 text-xs">
                        <p className="font-bold line-clamp-1">{item.product.title[language]}</p>
                        <p className="text-primary font-semibold">{formatCurrency(item.product.price)}</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => updateCartQty(item.product.id, item.quantity - 1)}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => updateCartQty(item.product.id, item.quantity + 1)}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-destructive"
                        onClick={() => removeFromCart(item.product.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {!checkoutSuccessOrder && cartItems.length > 0 && (
              <form onSubmit={handleCheckoutCart} className="border-t border-border pt-4 mt-6 space-y-4 text-xs">
                <div className="space-y-2">
                  <Label>Buyer Full Name</Label>
                  <Input
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="Full Name"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Email</Label>
                    <Input
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <Input
                      required
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1 pt-2 border-t border-border/40">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>{formatCurrency(cartSubtotal)}</span>
                  </div>

                  {levyConfig.enabled && (
                    <div className="flex justify-between text-gold font-medium">
                      <span>Community Levy ({levyConfig.percentage}%)</span>
                      <span>+{formatCurrency(communityLevyAmount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between font-display text-lg font-bold pt-1">
                    <span>Total Amount</span>
                    <span className="text-primary">{formatCurrency(cartTotal)}</span>
                  </div>
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold text-primary-foreground h-11">
                  {t('mkt.cart.checkout')} ({formatCurrency(cartTotal)})
                </Button>
              </form>
            )}
          </Card>
        </div>
      )}

      {/* TOUR BOOKING MODAL (FR-MKT-05) */}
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

            {tourCapacityError && (
              <div className="mb-4 p-3 rounded-lg border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300 text-xs font-semibold">
                {tourCapacityError}
              </div>
            )}

            {tourBookedSuccess ? (
              <div className="space-y-4 text-center py-6">
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
                <h4 className="font-display text-lg font-bold">Tour Booking Confirmed!</h4>
                <div className="p-4 rounded-xl border border-border bg-muted/30 text-xs space-y-1.5 text-left">
                  <p><strong>Tour:</strong> {selectedTour.title[language]}</p>
                  <p><strong>Date:</strong> {tourDate}</p>
                  <p><strong>Guests:</strong> {tourGuests} person(s)</p>
                  <p><strong>Total Price Paid:</strong> {formatCurrency(selectedTour.pricePerPerson * tourGuests)}</p>
                  <p><strong>Meeting Point:</strong> {selectedTour.meetingPoint[language]}</p>
                  <p className="text-emerald-600 dark:text-emerald-400 pt-1 font-semibold">
                    Payment confirmed! Confirmation email sent with date and meeting point.
                  </p>
                </div>
                <Button
                  className="w-full mt-2"
                  onClick={() => {
                    setTourBookedSuccess(false);
                    setSelectedTour(null);
                  }}
                >
                  Close
                </Button>
              </div>
            ) : (
              <form onSubmit={handleBookTourSubmit} className="space-y-4 text-xs">
                <div>
                  <Label>Select Tour Date Slot</Label>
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

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <Label>Customer Name</Label>
                    <Input
                      required
                      value={tourCustomerName}
                      onChange={(e) => setTourCustomerName(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label>Customer Phone</Label>
                    <Input
                      required
                      value={tourCustomerPhone}
                      onChange={(e) => setTourCustomerPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="guests">Group Size / Guests</Label>
                  <Input
                    id="guests"
                    type="number"
                    min={1}
                    max={Math.max(1, selectedTour.capacityPerSlot - selectedTour.bookedCount)}
                    value={tourGuests}
                    onChange={(e) => setTourGuests(Number(e.target.value))}
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Max available capacity: {Math.max(0, selectedTour.capacityPerSlot - selectedTour.bookedCount)} slots
                  </p>
                </div>

                <div className="p-4 rounded-lg bg-muted/40 border border-border flex items-center justify-between">
                  <span className="text-xs font-semibold">Total Tour Price</span>
                  <span className="font-display text-lg font-bold text-primary">
                    {formatCurrency(selectedTour.pricePerPerson * tourGuests)}
                  </span>
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold text-primary-foreground h-11">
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
