'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/lib/app-context';
import type { TourBooking } from '@/lib/app-context';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Compass, Calendar, MapPin, Users, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';

export default function TourismBookingPage() {
  const { tours, bookTour } = useApp();

  const [selectedTourId, setSelectedTourId] = useState<string>(tours[0]?.id || 't1');
  const [date, setDate] = useState<string>('2026-10-28');
  const [groupSize, setGroupSize] = useState<string>('2');

  const [errorMsg, setErrorMsg] = useState('');
  const [bookingConfirmation, setBookingConfirmation] = useState<TourBooking | null>(null);

  const activeTour = tours.find((t) => t.id === selectedTourId) || tours[0];
  const sizeNum = parseInt(groupSize, 10) || 1;
  const totalPrice = (activeTour?.pricePerPerson || 0) * sizeNum;

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const res = bookTour(selectedTourId, date, sizeNum);
    if (!res.success) {
      setErrorMsg(res.message || 'Booking failed.');
      return;
    }

    setBookingConfirmation(res.booking || null);
  };

  return (
    <div className="container mx-auto px-4 py-10 lg:px-8 max-w-5xl space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <Button asChild variant="ghost" size="sm" className="-ml-2 mb-1">
            <Link href="/marketplace"><ArrowLeft className="mr-1 h-4 w-4" /> Marketplace</Link>
          </Button>
          <h1 className="font-display text-3xl font-bold tracking-tight">
            Sacred Ile-Ife Cultural & Heritage Tours
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Book accredited guided experiences to the Ooni's palace, Oduduwa shrines, ancient museum bronzes, and sacred quarters.
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Available Tours Grid */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="font-display text-2xl font-bold flex items-center gap-2">
            <Compass className="h-6 w-6 text-primary" /> Guided Tour Packages
          </h2>

          <div className="grid gap-6">
            {tours.map((tour) => (
              <Card
                key={tour.id}
                className={`border-border hover:border-gold/40 transition-all cursor-pointer ${
                  selectedTourId === tour.id ? 'border-primary ring-1 ring-primary bg-primary/5' : ''
                }`}
                onClick={() => { setSelectedTourId(tour.id); setErrorMsg(''); }}
              >
                <CardHeader>
                  <div className="flex justify-between items-start gap-2">
                    <CardTitle className="font-display text-xl font-bold">{tour.title}</CardTitle>
                    <Badge className="bg-gradient-to-r from-primary to-gold font-mono">
                      {tour.currency} {tour.pricePerPerson.toLocaleString()} / person
                    </Badge>
                  </div>
                  <CardDescription className="text-sm leading-relaxed">{tour.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-primary" /> Meeting Point: <strong className="text-foreground">{tour.meetingPoint}</strong>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Users className="h-4 w-4 text-primary" /> Max Group Capacity: <strong className="text-foreground">{tour.maxCapacity} persons per slot</strong>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Booking Form Sidebar */}
        <div className="lg:col-span-1">
          <Card className="border-gold/30 shadow-lg sticky top-24">
            <CardHeader>
              <CardTitle className="font-display text-xl font-bold">Book Your Date & Slots</CardTitle>
              <CardDescription>Instant capacity check & booking confirmation.</CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleBook} className="space-y-4">
                {errorMsg && (
                  <div className="flex items-start gap-2 text-xs text-red-600 border border-red-500/30 bg-red-500/10 p-3 rounded-lg">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-500 mt-0.5" />
                    <p>{errorMsg}</p>
                  </div>
                )}

                <div className="space-y-2">
                  <Label>Selected Package</Label>
                  <p className="font-bold text-sm text-primary">{activeTour?.title}</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tDate">Select Tour Date</Label>
                  <Select value={date} onValueChange={setDate}>
                    <SelectTrigger id="tDate"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {activeTour?.availableDates.map((d) => (
                        <SelectItem key={d} value={d}>{d}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gSize">Group Size (Persons)</Label>
                  <Input
                    id="gSize"
                    type="number"
                    min={1}
                    max={activeTour?.maxCapacity || 20}
                    value={groupSize}
                    onChange={(e) => setGroupSize(e.target.value)}
                    required
                  />
                </div>

                <div className="rounded-lg border border-border bg-muted/20 p-3 flex justify-between items-center text-sm font-bold">
                  <span>Total Calculated Price:</span>
                  <span className="font-mono text-primary">{activeTour?.currency} {totalPrice.toLocaleString()}</span>
                </div>

                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold font-semibold text-primary-foreground">
                  Confirm Booking
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Dialog open={!!bookingConfirmation} onOpenChange={(open) => !open && setBookingConfirmation(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-emerald-600 font-display text-xl">
              <CheckCircle2 className="h-6 w-6" /> Tour Booking Confirmed!
            </DialogTitle>
            <DialogDescription>
              Your reservation reference and meeting point details are shown below.
            </DialogDescription>
          </DialogHeader>

          {bookingConfirmation && (
            <div className="space-y-4 py-2 text-sm">
              <div className="rounded-lg border border-gold/30 bg-gold/5 p-4 space-y-2 font-mono">
                <p><strong>Booking Reference:</strong> {bookingConfirmation.id}</p>
                <p><strong>Tour Name:</strong> {bookingConfirmation.tourName}</p>
                <p><strong>Date:</strong> {bookingConfirmation.date}</p>
                <p><strong>Group Size:</strong> {bookingConfirmation.groupSize} person(s)</p>
                <p><strong>Total Paid:</strong> NGN {bookingConfirmation.totalPrice.toLocaleString()}</p>
              </div>

              <div className="rounded-lg border border-border p-3 space-y-1 text-xs">
                <p className="font-bold flex items-center gap-1"><MapPin className="h-3.5 w-3.5 text-primary" /> Designated Meeting Point:</p>
                <p className="text-muted-foreground">{bookingConfirmation.meetingPoint}</p>
              </div>

              <Button onClick={() => setBookingConfirmation(null)} className="w-full bg-gradient-to-r from-primary to-gold">
                Done
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
