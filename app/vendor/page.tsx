'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Store, Plus, AlertTriangle, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function VendorPortalPage() {
  const { currentUser, products, addProduct } = useApp();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('25000');
  const [stock, setStock] = useState('10');
  const [imageUrl, setImageUrl] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!currentUser) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  // Check if current user is an approved vendor or super admin
  const isVendorApproved =
    currentUser.vendorApproved || currentUser.role === 'vendor' || currentUser.role === 'super_admin';

  const myProducts = products.filter((p) => p.vendorId === currentUser.id || currentUser.role === 'super_admin');

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!title.trim() || !description.trim() || !price || !stock) {
      setErrorMsg('All product details (title, description, price, stock) are required.');
      return;
    }

    const res = addProduct(
      title.trim(),
      description.trim(),
      parseFloat(price) || 0,
      parseInt(stock, 10) || 0,
      imageUrl,
    );

    if (!res.success) {
      setErrorMsg(res.message || 'Product listing failed.');
      return;
    }

    setSuccessMsg('Product successfully listed and live on the marketplace!');
    setTitle('');
    setDescription('');
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/marketplace"><ArrowLeft className="mr-1 h-4 w-4" /> Marketplace</Link>
          </Button>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Vendor Storefront Portal
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            List traditional crafts, adire textiles, and artisan beadwork for local and global buyers.
          </p>
        </div>
        <Badge className="bg-primary text-primary-foreground px-3 py-1 text-xs self-start md:self-auto">
          Vendor Status: {isVendorApproved ? 'APPROVED VENDOR' : 'PENDING APPROVAL'}
        </Badge>
      </div>

      {!isVendorApproved ? (
        <Card className="border-amber-500/30 bg-amber-500/5 p-6 text-center space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <h2 className="font-display text-xl font-bold text-amber-800 dark:text-amber-300">Vendor Application Pending Review</h2>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            Your merchant account registration is currently pending verification by Palace Administrators. You cannot list products for sale until your vendor status is verified and approved.
          </p>
          <div className="pt-2">
            <Button asChild variant="outline">
              <Link href="/roles">Switch Role to Approved Vendor / Super Admin to Test</Link>
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {errorMsg && (
            <div className="flex items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-600">
              <AlertTriangle className="h-5 w-5 shrink-0 text-red-500" />
              <p>{errorMsg}</p>
            </div>
          )}

          {successMsg && (
            <div className="flex items-center gap-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-700">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <p>{successMsg}</p>
            </div>
          )}

          {/* Add Product Form */}
          <Card className="border-gold/30">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" /> List New Craft Product
              </CardTitle>
              <CardDescription>Submit product details, price, and initial inventory stock.</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddProduct} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="title">Product Title</Label>
                    <Input
                      id="title"
                      placeholder="e.g. Royal Ife Crown Beaded Necklace"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="price">Price (NGN)</Label>
                    <Input
                      id="price"
                      type="number"
                      placeholder="25000"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="stock">Initial Stock Quantity</Label>
                    <Input
                      id="stock"
                      type="number"
                      placeholder="10"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="image">Image URL (Optional)</Label>
                    <Input
                      id="image"
                      placeholder="https://..."
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="desc">Product Description & Materials</Label>
                  <Textarea
                    id="desc"
                    rows={3}
                    placeholder="Describe craftsmanship, materials, size..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    required
                  />
                </div>

                <Button type="submit" className="bg-gradient-to-r from-primary to-gold font-semibold">
                  Publish Product Listing
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Vendor's Existing Products */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Store className="h-5 w-5 text-primary" /> My Listed Storefront Items ({myProducts.length})
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              {myProducts.map((p) => (
                <Card key={p.id} className="p-4 border-border flex gap-4 items-center">
                  <img src={p.imageUrl} alt={p.title} className="h-20 w-20 rounded-lg object-cover border" />
                  <div className="space-y-1 min-w-0 flex-1">
                    <h3 className="font-bold text-base truncate">{p.title}</h3>
                    <p className="text-xs text-muted-foreground line-clamp-1">{p.description}</p>
                    <div className="flex items-center gap-3 text-xs font-mono pt-1">
                      <span className="font-bold text-primary">NGN {p.price.toLocaleString()}</span>
                      <Badge variant="outline">{p.stock} in stock</Badge>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
