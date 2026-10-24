'use client';

import React, { useState } from 'react';
import { useApp, ProductItem, TourItem } from '@/lib/app-context';
import { useLanguage } from '@/components/language-provider';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  ShoppingBag,
  ShoppingCart,
  Compass,
  Building,
  Plus,
  Search,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Clock,
  Phone,
  Trash2,
} from 'lucide-react';

export default function MarketplacePage() {
  const { t, language } = useLanguage();
  const {
    currentUser,
    products,
    addProduct,
    cart,
    addToCart,
    removeFromCart,
    clearCart,
    checkoutCart,
    tours,
    bookTour,
    businesses,
  } = useApp();

  // New product form state (US-19)
  const [newProdModalOpen, setNewProdModalOpen] = useState(false);
  const [prodTitle, setProdTitle] = useState('');
  const [prodDesc, setProdDesc] = useState('');
  const [prodPrice, setProdPrice] = useState('25000');
  const [prodStock, setProdStock] = useState('10');
  const [prodMsg, setProdMsg] = useState('');

  // Cart / Checkout state (US-20)
  const [cartOpen, setCartOpen] = useState(false);
  const [buyerName, setBuyerName] = useState(currentUser?.name || '');
  const [buyerContact, setBuyerContact] = useState(currentUser?.emailOrPhone || '');
  const [checkoutMsg, setCheckoutMsg] = useState('');
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [outOfStockMsg, setOutOfStockMsg] = useState('');

  // Tour Booking state (US-21)
  const [tourModalOpen, setTourModalOpen] = useState(false);
  const [selectedTour, setSelectedTour] = useState<TourItem | null>(null);
  const [tourDate, setTourDate] = useState('2026-11-20');
  const [groupSize, setGroupSize] = useState('2');
  const [tourError, setTourError] = useState('');
  const [tourConfirmed, setTourConfirmed] = useState<{ date: string; meetingPoint: string; total: number } | null>(null);

  // Business directory state (US-22)
  const [bizSearch, setBizSearch] = useState('');

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setProdMsg('');

    const res = addProduct({
      vendorId: currentUser?.id || 'u6',
      vendorName: currentUser?.name || 'Approved Vendor',
      title: prodTitle,
      description: prodDesc,
      price: Number(prodPrice),
      currency: 'NGN',
      stock: Number(prodStock),
      images: ['https://images.pexels.com/photos/32405947/pexels-photo-32405947.jpeg?auto=compress&cs=tinysrgb&h=650&w=940'],
    });

    if (!res.success) {
      setProdMsg(res.error || 'Vendor not approved.');
      return;
    }

    setProdTitle('');
    setProdDesc('');
    setNewProdModalOpen(false);
  };

  const handleAddToCart = (product: ProductItem) => {
    setOutOfStockMsg('');
    const res = addToCart(product, 1);
    if (!res.success) {
      setOutOfStockMsg(res.error || 'Out of stock');
    }
  };

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setCheckoutMsg('');

    const res = checkoutCart(cart, buyerName, buyerContact);
    if (!res.success) {
      setCheckoutMsg(res.error || 'Checkout failed');
      return;
    }

    setOrderConfirmed(true);
  };

  const handleOpenTour = (tour: TourItem) => {
    setSelectedTour(tour);
    setTourDate('2026-11-20');
    setGroupSize('2');
    setTourError('');
    setTourConfirmed(null);
    setTourModalOpen(true);
  };

  const handleBookTourSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTour) return;
    setTourError('');

    const res = bookTour(
      selectedTour.id,
      tourDate,
      Number(groupSize),
      buyerName || 'Tour Guest',
      buyerContact || 'guest@example.com',
    );

    if (!res.success) {
      setTourError(res.error || 'Booking failed');
      return;
    }

    setTourConfirmed({
      date: tourDate,
      meetingPoint: selectedTour.meetingPoint,
      total: selectedTour.pricePerPerson * Number(groupSize),
    });
  };

  const filteredBusinesses = businesses.filter(
    (b) =>
      b.status === 'approved' &&
      (b.name.toLowerCase().includes(bizSearch.toLowerCase()) ||
        b.category.toLowerCase().includes(bizSearch.toLowerCase())),
  );

  const cartTotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative min-h-[40vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/32405947/pexels-photo-32405947.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600"
            alt="Marketplace & Tourism"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/85 via-secondary/60 to-background" />
        </div>
        <div className="absolute right-0 top-0 h-full w-2 bg-kente opacity-60" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <Badge className="mb-4 w-fit border-gold/40 bg-gold/10 text-gold backdrop-blur-sm">
                <ShoppingBag className="mr-1.5 h-3.5 w-3.5" />
                Crafts, Tourism & Local Economy
              </Badge>
              <h1 className="font-display text-4xl font-bold tracking-tight text-secondary-foreground sm:text-5xl lg:text-6xl">
                Tourism & Marketplace
              </h1>
              <p className="mt-4 max-w-2xl text-lg text-secondary-foreground/85">
                Buy authentic Yoruba crafts, book palace tours, and explore the business directory.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Button onClick={() => setCartOpen(true)} className="bg-gold text-gold-foreground font-semibold relative">
                <ShoppingCart className="mr-2 h-4 w-4" />
                Cart ({cart.reduce((a, b) => a + b.quantity, 0)})
              </Button>
              <Button onClick={() => setNewProdModalOpen(true)} variant="outline" className="border-gold/40 bg-secondary-foreground/10 text-secondary-foreground">
                <Plus className="mr-2 h-4 w-4" />
                List Craft Product (US-19)
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tabs */}
      <section className="container mx-auto px-4 py-12 lg:px-8">
        <Tabs defaultValue="crafts" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="crafts" className="font-display">Crafts Marketplace (US-20)</TabsTrigger>
            <TabsTrigger value="tours" className="font-display">Guided Tours (US-21)</TabsTrigger>
            <TabsTrigger value="directory" className="font-display">Business Directory (US-22)</TabsTrigger>
          </TabsList>

          {/* Tab 1: Crafts */}
          <TabsContent value="crafts">
            {outOfStockMsg && (
              <div className="mb-6 p-4 bg-amber-100 border border-amber-300 text-amber-900 text-xs rounded-lg flex items-center gap-2">
                <AlertCircle className="h-5 w-5 shrink-0" />
                <div>{outOfStockMsg}</div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((prod) => (
                <Card key={prod.id} className="p-5 border-border/60 flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-video overflow-hidden rounded-lg mb-4">
                      <img src={prod.images[0]} alt={prod.title} className="h-full w-full object-cover" />
                      <div className="absolute right-2 top-2">
                        {prod.stock > 0 ? (
                          <Badge className="bg-green-700">{prod.stock} in stock</Badge>
                        ) : (
                          <Badge variant="destructive">Out of Stock</Badge>
                        )}
                      </div>
                    </div>

                    <h3 className="font-display font-bold text-lg">{prod.title}</h3>
                    <p className="text-xs text-muted-foreground mt-1">{prod.description}</p>
                    <p className="text-xs font-medium text-primary mt-2">Vendor: {prod.vendorName}</p>
                  </div>

                  <div className="mt-6 pt-4 border-t flex items-center justify-between">
                    <span className="font-display font-bold text-lg">
                      {prod.currency} {prod.price.toLocaleString()}
                    </span>

                    <Button
                      onClick={() => handleAddToCart(prod)}
                      disabled={prod.stock <= 0}
                      size="sm"
                      className="bg-primary text-primary-foreground font-semibold"
                    >
                      {prod.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Tab 2: Tours (US-21) */}
          <TabsContent value="tours">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {tours.map((tour) => (
                <Card key={tour.id} className="p-6 border-border/60 flex flex-col justify-between">
                  <div>
                    <div className="relative aspect-video overflow-hidden rounded-lg mb-4">
                      <img src={tour.image} alt={tour.title} className="h-full w-full object-cover" />
                      <Badge className="absolute right-2 top-2 bg-gold text-gold-foreground font-semibold">
                        {tour.availableSlots} slots left
                      </Badge>
                    </div>

                    <h3 className="font-display font-bold text-xl">{tour.title}</h3>
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{tour.description}</p>

                    <div className="mt-4 text-xs space-y-1 text-muted-foreground bg-muted/30 p-3 rounded-md">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-primary" /> Meeting Point: <strong>{tour.meetingPoint}</strong>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t flex items-center justify-between">
                    <div>
                      <span className="text-xs text-muted-foreground block">Price per person</span>
                      <span className="font-display font-bold text-lg">
                        {tour.currency} {tour.pricePerPerson.toLocaleString()}
                      </span>
                    </div>

                    <Button
                      onClick={() => handleOpenTour(tour)}
                      className="bg-primary text-primary-foreground font-semibold"
                    >
                      Book Tour Dates
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Tab 3: Business Directory (US-22) */}
          <TabsContent value="directory">
            <div className="mb-6 max-w-md relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search local businesses by name or category..."
                className="pl-9"
                value={bizSearch}
                onChange={(e) => setBizSearch(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredBusinesses.map((biz) => (
                <Card key={biz.id} className="p-5 border-border/60">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline" className="border-primary/30 text-primary">
                      {biz.category}
                    </Badge>
                    <Badge className="bg-green-700">Approved Listing</Badge>
                  </div>

                  <h3 className="font-display font-bold text-lg">{biz.name}</h3>

                  <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-primary" /> {biz.address}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-primary" /> {biz.phone}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-primary" /> {biz.hours}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </section>

      {/* Vendor List Product Modal (US-19) */}
      <Dialog open={newProdModalOpen} onOpenChange={setNewProdModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>List New Craft Item</DialogTitle>
          </DialogHeader>

          {prodMsg && (
            <div className="p-3 bg-amber-100 border border-amber-300 text-amber-900 text-xs rounded-md flex items-start gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>{prodMsg}</div>
            </div>
          )}

          <form onSubmit={handleAddProduct} className="space-y-4 py-2">
            <div>
              <Label htmlFor="prod-t">Product Title</Label>
              <Input
                id="prod-t"
                placeholder="e.g. Hand-carved Osun Wooden Stool"
                value={prodTitle}
                onChange={(e) => setProdTitle(e.target.value)}
                required
              />
            </div>

            <div>
              <Label htmlFor="prod-d">Description</Label>
              <Textarea
                id="prod-d"
                placeholder="Product details..."
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
                rows={3}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <Label htmlFor="prod-p">Price (NGN ₦)</Label>
                <Input
                  id="prod-p"
                  type="number"
                  value={prodPrice}
                  onChange={(e) => setProdPrice(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="prod-s">Initial Stock</Label>
                <Input
                  id="prod-s"
                  type="number"
                  value={prodStock}
                  onChange={(e) => setProdStock(e.target.value)}
                  required
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setNewProdModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" className="bg-primary font-semibold">
                Submit Craft Listing
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Cart & Checkout Modal (US-20) */}
      <Dialog open={cartOpen} onOpenChange={setCartOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-primary" />
              Your Shopping Cart
            </DialogTitle>
          </DialogHeader>

          {orderConfirmed ? (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="font-display text-xl font-bold text-green-800">Order Confirmed!</h3>
              <p className="text-xs text-muted-foreground">
                Payment webhook verified! Order created. Both buyer and vendor notifications sent.
              </p>
              <Button
                onClick={() => {
                  setOrderConfirmed(false);
                  setCartOpen(false);
                }}
                className="bg-primary"
              >
                Close
              </Button>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">Your cart is currently empty.</div>
          ) : (
            <form onSubmit={handleCheckout} className="space-y-4 py-2">
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {cart.map((item) => (
                  <div key={item.product.id} className="flex items-center justify-between text-xs p-2 bg-muted/30 rounded border">
                    <div>
                      <strong className="block text-foreground">{item.product.title}</strong>
                      <span className="text-muted-foreground">Qty: {item.quantity} x ₦{item.product.price.toLocaleString()}</span>
                    </div>
                    <Button onClick={() => removeFromCart(item.product.id)} variant="ghost" size="icon" className="h-6 w-6 text-destructive">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t flex justify-between font-bold text-sm">
                <span>Total Amount:</span>
                <span className="text-primary">NGN ₦{cartTotal.toLocaleString()}</span>
              </div>

              {checkoutMsg && (
                <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive text-xs rounded-md">
                  {checkoutMsg}
                </div>
              )}

              <div>
                <Label htmlFor="b-name">Buyer Name</Label>
                <Input id="b-name" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} required />
              </div>

              <div>
                <Label htmlFor="b-contact">Buyer Email/Phone</Label>
                <Input id="b-contact" value={buyerContact} onChange={(e) => setBuyerContact(e.target.value)} required />
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setCartOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-gold text-gold-foreground font-semibold">
                  Pay Online & Confirm Order
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Tour Booking Modal (US-21) */}
      <Dialog open={tourModalOpen} onOpenChange={setTourModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Book Guided Palace Tour</DialogTitle>
          </DialogHeader>

          {selectedTour && (
            <div>
              {tourConfirmed ? (
                <div className="text-center py-6 space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <CheckCircle2 className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-green-800">Booking Confirmed!</h3>
                  <div className="text-xs text-muted-foreground space-y-1 bg-muted p-3 rounded-md">
                    <div>Tour Date: <strong>{tourConfirmed.date}</strong></div>
                    <div>Meeting Point: <strong>{tourConfirmed.meetingPoint}</strong></div>
                    <div>Total Paid: <strong>{selectedTour.currency} {tourConfirmed.total.toLocaleString()}</strong></div>
                  </div>
                  <Button onClick={() => setTourModalOpen(false)} className="bg-primary">
                    Done
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleBookTourSubmit} className="space-y-4 py-2">
                  <p className="text-xs text-muted-foreground">
                    Tour: <strong>{selectedTour.title}</strong>
                  </p>

                  {tourError && (
                    <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive text-xs rounded-md">
                      {tourError}
                    </div>
                  )}

                  <div>
                    <Label htmlFor="tour-date">Preferred Tour Date</Label>
                    <Input
                      id="tour-date"
                      type="date"
                      value={tourDate}
                      onChange={(e) => setTourDate(e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="group-size">Group Size (Persons)</Label>
                    <Input
                      id="group-size"
                      type="number"
                      value={groupSize}
                      onChange={(e) => setGroupSize(e.target.value)}
                      min="1"
                      required
                    />
                  </div>

                  <div className="p-3 bg-muted rounded-md text-xs flex justify-between font-bold">
                    <span>Total Calculated Price:</span>
                    <span className="text-primary">
                      {selectedTour.currency} {(selectedTour.pricePerPerson * (Number(groupSize) || 1)).toLocaleString()}
                    </span>
                  </div>

                  <DialogFooter>
                    <Button variant="outline" onClick={() => setTourModalOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" className="bg-primary font-semibold">
                      Confirm & Pay Tour Booking
                    </Button>
                  </DialogFooter>
                </form>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
