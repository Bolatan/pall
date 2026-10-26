'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Users,
  Search,
  MapPin,
  Building,
  Mail,
  Phone,
  Globe,
  Home,
  ShieldCheck,
  UserCheck,
  Lock,
} from 'lucide-react';

interface DirectoryMember {
  id: string;
  name: string;
  role: string;
  quarter?: string;
  family?: string;
  location?: 'home' | 'abroad';
  email?: string;
  phone?: string;
  contactDetails?: string;
}

export default function MembersDirectoryPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState<DirectoryMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [quarterFilter, setQuarterFilter] = useState<string>('all');
  const [locationFilter, setLocationFilter] = useState<string>('all');

  const fetchDirectory = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (quarterFilter !== 'all') params.set('quarter', quarterFilter);
      if (locationFilter !== 'all') params.set('location', locationFilter);

      const res = await fetch(`/api/members/directory?${params.toString()}`);
      if (res.ok) {
        const data = await res.json();
        setMembers(data.directory || []);
      }
    } catch {
      // Ignore error for mock fallback
    } finally {
      setLoading(false);
    }
  }, [search, quarterFilter, locationFilter]);

  useEffect(() => {
    fetchDirectory();
  }, [fetchDirectory]);

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8 space-y-8">
      {/* Page Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary via-primary/95 to-gold/90 p-8 text-primary-foreground shadow-xl">
        <div className="relative z-10 space-y-2">
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-gold-300" />
            <span className="text-xs font-bold uppercase tracking-wider text-gold-200">FR-MEM-10 Member Directory</span>
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Ile-Ife Indigenes & Member Directory
          </h1>
          <p className="max-w-2xl text-sm opacity-90">
            Connect with verified members across Ile-Ife quarters and the diaspora. Directory listings are subject to each member&apos;s personal privacy settings.
          </p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <Card className="border-gold/20 shadow-md">
        <CardContent className="p-6 space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by member name, quarter, or family..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>

            <Select value={quarterFilter} onValueChange={setQuarterFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by Quarter" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Quarters</SelectItem>
                <SelectItem value="Iremo">Iremo</SelectItem>
                <SelectItem value="Moore">Moore</SelectItem>
                <SelectItem value="Okerewe">Okerewe</SelectItem>
                <SelectItem value="Ilode">Ilode</SelectItem>
                <SelectItem value="Enuwa">Enuwa</SelectItem>
                <SelectItem value="Egbedi">Egbedi</SelectItem>
              </SelectContent>
            </Select>

            <Select value={locationFilter} onValueChange={setLocationFilter}>
              <SelectTrigger>
                <SelectValue placeholder="Filter by Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Home & Diaspora</SelectItem>
                <SelectItem value="home">Home (Ile-Ife / Nigeria)</SelectItem>
                <SelectItem value="abroad">Abroad (Diaspora)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Directory Grid */}
      {loading ? (
        <div className="flex justify-center p-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      ) : members.length === 0 ? (
        <Card className="text-center p-8">
          <CardContent className="space-y-3">
            <Users className="mx-auto h-12 w-12 text-muted-foreground opacity-50" />
            <h3 className="text-lg font-bold">No Public Members Found</h3>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              No verified members matched your search filters or all matching profiles have set their directory visibility to private.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {members.map((m) => (
            <Card key={m.id} className="border-gold/20 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary font-bold">
                      {m.name.charAt(0)}
                    </div>
                    <div>
                      <CardTitle className="text-base font-bold flex items-center gap-1.5">
                        {m.name}
                        <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      </CardTitle>
                      <CardDescription className="text-xs">
                        {m.role === 'UNION_OFFICER' ? 'Union Officer' : m.role === 'PALACE_ADMIN' ? 'Palace Admin' : 'Verified Member'}
                      </CardDescription>
                    </div>
                  </div>
                  {m.location && (
                    <Badge variant="outline" className={m.location === 'abroad' ? 'border-sky-500 text-sky-700 bg-sky-50' : 'border-emerald-500 text-emerald-700 bg-emerald-50'}>
                      {m.location === 'abroad' ? (
                        <span className="flex items-center gap-1 text-[11px]"><Globe className="h-3 w-3" /> Diaspora</span>
                      ) : (
                        <span className="flex items-center gap-1 text-[11px]"><Home className="h-3 w-3" /> Home</span>
                      )}
                    </Badge>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-3 text-sm pt-0">
                {m.quarter && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Building className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>Quarter: <strong className="text-foreground">{m.quarter}</strong></span>
                  </div>
                )}

                {m.family && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-primary shrink-0" />
                    <span>Family / Household: <strong className="text-foreground">{m.family}</strong></span>
                  </div>
                )}

                {(m.email || m.phone) ? (
                  <div className="pt-2 border-t space-y-1 text-xs">
                    {m.email && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Mail className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{m.email}</span>
                      </div>
                    )}
                    {m.phone && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Phone className="h-3.5 w-3.5 shrink-0" />
                        <span>{m.phone}</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="pt-2 border-t text-[11px] text-muted-foreground flex items-center gap-1 italic">
                    <Lock className="h-3 w-3 text-amber-600" /> Contact details hidden by privacy settings
                  </div>
                )}
              </CardContent>

              <CardFooter className="pt-2 border-t bg-muted/20 flex justify-between items-center text-xs">
                <span className="text-muted-foreground flex items-center gap-1">
                  <UserCheck className="h-3.5 w-3.5 text-emerald-600" /> Active Member
                </span>
                <Button size="sm" variant="ghost" className="h-7 text-xs text-primary" asChild>
                  <Link href={`/dashboard`}>View Profile</Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Directory Privacy Note */}
      <Card className="bg-primary/5 border-primary/20">
        <CardContent className="p-4 text-xs text-muted-foreground flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-primary shrink-0" />
            <span>
              Want to manage your visibility or hide your contact details from the public directory? Update your privacy settings on your account dashboard.
            </span>
          </div>
          {user ? (
            <Button size="sm" variant="outline" asChild className="shrink-0">
              <Link href="/dashboard">Privacy Settings</Link>
            </Button>
          ) : (
            <Button size="sm" variant="outline" asChild className="shrink-0">
              <Link href="/login">Log In to Edit</Link>
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
