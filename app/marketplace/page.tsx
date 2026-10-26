'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import type { VendorProduct, CartItem } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { ShoppingBag, ShoppingCart, CheckCircle2, AlertCircle, Plus, Store, Compass, Building2, ArrowRight } from 'lucide-react';

export default function MarketplacePage() {
  const { products, placeOrder, currentUser } = useApp();

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [buyerName, setBuyerName] = useState(currentUser?.name || '');
  const [orderConfirmedId, setOrderConfirmedId] = useState<string | null>(null);
  const [cartError, setCartError] = useState('');

  const liveProducts = products.filter((p) => p.status === 'live');

  const addToCart = (product: VendorProduct) => {
    setCartError('');
    if (product.stock <= 0) {
      alert(`Sorry, "${product.title}" is currently out of stock.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert(`Cannot add more. Remaining stock is ${product.stock}.`);
          return prev;
        }
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const totalCartPrice = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  const handleCheckout = () => {
    setCartError('');
    if (cart.length === 0) return;
    if (!buyerName.trim()) {
      setCartError('Please enter your buyer name.');
      return;
    }

    const res = placeOrder(cart, buyerName.trim());
    if (!res.success) {
      setCartError(res.message || 'Checkout failed.');
      return;
    }

    setOrderConfirmedId(res.orderId || null);
    setCart([]);
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-6xl space-y-10">
      {/* Navigation Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Badge className="bg-gold/20 text-gold border-gold/40 text-xs mb-2">
            Ife Traditional Crafts & Cultural Tourism
          </Badge>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Ile-Ife Arts, Tours & Business Marketplace
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Discover authentic Adire textiles, bronze castings, beadwork, tour bookings, and local business directory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button asChild variant="outline">
            <Link href="/tourism"><Compass className="mr-1.5 h-4 w-4" /> Book Guided Tour</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/marketplace/directory"><Building2 className="mr-1.5 h-4 w-4" /> Business Directory</Link>
          </Button>
          <Button onClick={() => setCartOpen(true)} className="bg-gradient-to-r from-primary to-gold font-semibold relative">
            <ShoppingCart className="mr-2 h-4 w-4" /> Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
          </Button>
        </div>
      </div>

      {/* Vendor Portal Link Banner */}
      <div className="rounded-xl border border-gold/30 bg-gold/5 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Store className="h-8 w-8 text-primary shrink-0" />
          <div>
            <h3 className="font-bold text-lg">Are you a local Ife Artisan or Guild Merchant?</h3>
            <p className="text-sm text-muted-foreground">List your crafts, artworks, and textiles for global buyers in our vendor portal.</p>
          </div>
        </div>
        <Button asChild className="shrink-0 bg-primary text-primary-foreground font-semibold">
          <Link href="/vendor">Vendor Portal <ArrowRight className="ml-1.5 h-4 w-4" /></Link>
        </Button>
      </div>

      {/* Products Grid */}
      <div className="space-y-6">
        <h2 className="font-display text-2xl font-bold flex items-center gap-2">
          <ShoppingBag className="h-6 w-6 text-primary" /> Authentic Local Crafts & Artworks
        </h2>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {liveProducts.map((prod) => (
            <Card key={prod.id} className="overflow-hidden border-border/60 hover:border-gold/40 transition-all shadow-md flex flex-col justify-between">
              <div className="relative aspect-square overflow-hidden bg-muted">
                <img src={prod.imageUrl} alt={prod.title} className="h-full w-full object-cover" />
                <div className="absolute top-3 right-3">
                  <Badge variant="outline" className={prod.stock > 0 ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}>
                    {prod.stock > 0 ? `${prod.stock} in stock` : 'Out of Stock'}
                  </Badge>
                </div>
              </div>

              <CardHeader className="p-4 pb-2">
                <CardTitle className="font-display text-lg font-bold">{prod.title}</CardTitle>
                <CardDescription className="text-xs text-muted-foreground">Vendor: {prod.vendorName}</CardDescription>
              </CardHeader>

              <CardContent className="px-4 py-2">
                <p className="text-sm text-muted-foreground line-clamp-2">{prod.description}</p>
                <p className="text-lg font-bold font-mono text-primary mt-2">NGN {prod.price.toLocaleString()}</p>
              </CardContent>

              <CardFooter className="p-4 pt-2">
                <Button
                  onClick={() => addToCart(prod)}
                  disabled={prod.stock <= 0}
                  className="w-full bg-gradient-to-r from-primary to-gold font-semibold"
                >
                  <Plus className="mr-1.5 h-4 w-4" /> Add to Cart
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>

      {/* Cart Dialog */}
      <Dialog open={cartOpen} onOpenChange={(open) => { if (!open) setOrderConfirmedId(null); setCartOpen(open); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display text-xl">
              <ShoppingCart className="h-5 w-5 text-primary" /> Shopping Cart
            </DialogTitle>
            <DialogDescription>Review your items and proceed with online payment confirmation.</DialogDescription>
          </DialogHeader>

          {orderConfirmedId ? (
            <div className="text-center py-6 space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="font-display text-xl font-bold">Order Placed & Confirmed!</h3>
              <p className="text-sm text-muted-foreground">
                Payment confirmed by webhook. The vendor and buyer have been sent order notifications.
              </p>
              <div className="rounded-lg border border-gold/30 bg-gold/5 p-3 font-mono text-xs">
                Order ID: {orderConfirmedId}
              </div>
              <Button onClick={() => { setOrderConfirmedId(null); setCartOpen(false); }} className="w-full">
                Continue Shopping
              </Button>
            </div>
          ) : (
            <div className="space-y-4 py-2">
              {cartError && (
                <div className="flex items-center gap-2 text-xs text-red-500 font-medium">
                  <AlertCircle className="h-4 w-4" /> {cartError}
                </div>
              )}

              {cart.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground py-6">Your cart is currently empty.</p>
              ) : (
                <>
                  <div className="divide-y divide-border border rounded-lg overflow-hidden max-h-60 overflow-y-auto">
                    {cart.map((item) => (
                      <div key={item.product.id} className="p-3 flex items-center justify-between text-xs">
                        <div>
                          <p className="font-bold text-foreground">{item.product.title}</p>
                          <p className="text-muted-foreground">Qty: {item.quantity} × NGN {item.product.price.toLocaleString()}</p>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => removeFromCart(item.product.id)} className="text-red-500 hover:text-red-700 text-xs">
                          Remove
                        </Button>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-center font-bold text-base border-t border-border pt-2">
                    <span>Total Amount:</span>
                    <span className="font-mono text-primary">NGN {totalCartPrice.toLocaleString()}</span>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bName">Buyer Full Name</Label>
                    <Input id="bName" value={buyerName} onChange={(e) => setBuyerName(e.target.value)} required />
                  </div>

                  <Button onClick={handleCheckout} className="w-full bg-gradient-to-r from-primary to-gold font-semibold">
                    Pay Online & Confirm Order (Webhook Verified)
                  </Button>
                </>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
