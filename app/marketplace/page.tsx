'use client';
import {LandmarkCard,LandmarkGuide} from '@/components/landmark-guide';
import {LiveMarketplace} from '@/components/live-marketplace';
import {MarketplaceCatalogue} from '@/components/marketplace-catalogue';
import Link from 'next/link';
import {SignedIn} from '@/components/signed-in';
import {HubWorkspace} from '@/components/hub-workspace';
import {LegacyPreview} from '@/components/legacy-preview';

import { HeroBackdrop } from '@/components/hero-backdrop';

import { ifeImages } from '@/lib/ife-theme';
import React, { useState } from 'react';
import {
  ShoppingBag,
  Compass,
  Store,
  MapPin,
  Plus,
  CheckCircle2,
  Clock,
  Star,
  Send,
  Sparkles,
  ShieldCheck,
  PackagePlus,
  Bell,
  DollarSign,
} from '@/components/icons';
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
import type { OrderStatus, ProductCategory } from '@/lib/marketplace-store';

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
    pendingBusinesses,
    landmarks,
    levyConfig,
    registerVendor,
    approveVendor,
    addProduct,
    createOrder,
    updateOrderStatus,
    approveBusiness,
    updateLevyConfig,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState('products');

  // Role checks
  const isPalaceAdmin = user?.role === 'PALACE_ADMIN';
  const isVendor = approvedVendors.some((v) => v.email === user?.email);
  const userVendorRecord = vendors.find((v) => v.email === user?.email);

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
    <div>
      <div data-legacy-preview className="flex flex-col">
      <LegacyPreview module="marketplace" links={[{href:"/hub/tourism",label:"Tourism"},{href:"/hub/directories",label:"Business directory"}]}/>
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

            </div>
            <TabsContent value="products"><LiveMarketplace/></TabsContent>

            {/* Published information is separate from live ticketing and bookings. */}
            <TabsContent value="tours"><MarketplaceCatalogue section="tours" language={language}/></TabsContent>
            <TabsContent value="directory" className="space-y-6">
              <Link href="/explore" className="inline-flex items-center gap-2 rounded-md border bg-card px-4 py-2 font-semibold text-primary"><MapPin className="h-5 w-5"/>Explore businesses on the map</Link>
              <MarketplaceCatalogue section="businesses" language={language}/>
            </TabsContent>

            {/* TAB 4: SACRED LANDMARKS & SHRINES (FR-MKT-08) */}
            <TabsContent value="landmarks" className="space-y-6"><Link href="/explore" className="inline-flex items-center gap-2 rounded-md border bg-card px-4 py-2 font-semibold text-primary"><MapPin className="h-5 w-5"/>Explore landmarks on the map</Link>
              <div>
                <h2 className="font-display text-2xl font-bold">{t('mkt.landmarks.title')}</h2>
                <p className="text-sm text-muted-foreground">
                  Sacred shrines, cultural monuments, and landmarks of Ile-Ife with geographic locations and photos.
                </p>
              </div>

              <LandmarkGuide rows={landmarks} language={language}/>
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {!landmarks.length&&<div className="col-span-full rounded-xl border border-dashed p-6">No published landmarks yet. <Link href="/heritage" className="text-primary underline">Explore heritage</Link></div>}
                {landmarks.map(lmk=><LandmarkCard key={lmk.id} data={lmk} language={language}/>)}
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

    </div><SignedIn><HubWorkspace moduleId="marketplace"/></SignedIn></div>
  );
}
