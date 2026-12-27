'use client';
import {HubWorkspace} from '@/components/hub-workspace';
import {LegacyPreview} from '@/components/legacy-preview';

import { HeroBackdrop } from '@/components/hero-backdrop';

import { ifeImages } from '@/lib/ife-theme';
import React, { useState, useMemo } from 'react';
import { Users, MapPin, Crown, X, Search, PlusCircle, ShieldCheck, CheckCircle2, FileEdit } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useLanguage } from '@/components/language-provider';
import { useAuth } from '@/components/auth-provider';
import { useCommunity } from '@/components/community-provider';
import { ChiefExt } from '@/lib/community-store';
import { ContentStatus } from '@/lib/data';

export default function ChiefsPage() {
  const { t, language } = useLanguage();
  const { user } = useAuth();
  const { publishedChiefs, draftItems, reviewItems, addChiefItem, updateContentStatus } = useCommunity();

  const [search, setSearch] = useState('');
  const [selectedChief, setSelectedChief] = useState<ChiefExt | null>(null);

  // Chief Management Modal State
  const [showAddChiefModal, setShowAddChiefModal] = useState(false);
  const [chiefNameEn, setChiefNameEn] = useState('');
  const [chiefNameYo, setChiefNameYo] = useState('');
  const [chiefTitleEn, setChiefTitleEn] = useState('');
  const [chiefTitleYo, setChiefTitleYo] = useState('');
  const [chiefQuarterEn, setChiefQuarterEn] = useState('Iremo Quarter');
  const [chiefQuarterYo, setChiefQuarterYo] = useState('Àdúgbò Iremo');
  const [chiefOrder, setChiefOrder] = useState('5');
  const [chiefBioEn, setChiefBioEn] = useState('');
  const [chiefBioYo, setChiefBioYo] = useState('');
  const [chiefRespEn, setChiefRespEn] = useState('');
  const [chiefRespYo, setChiefRespYo] = useState('');
  const [chiefStatus, setChiefStatus] = useState<ContentStatus>('published');
  const [formSuccessMessage, setFormSuccessMessage] = useState('');

  // Search & Filtered Chiefs sorted by Order of Precedence
  const filteredChiefs = useMemo(() => {
    return publishedChiefs
      .filter((chief) => {
        if (!search) return true;
        const q = search.toLowerCase();
        return (
          chief.name[language].toLowerCase().includes(q) ||
          chief.title[language].toLowerCase().includes(q) ||
          chief.quarter[language].toLowerCase().includes(q) ||
          chief.bio[language].toLowerCase().includes(q)
        );
      })
      .sort((a, b) => a.order - b.order);
  }, [publishedChiefs, search, language]);

  const handleAddChief = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chiefNameEn || !chiefTitleEn) return;

    addChiefItem({
      name: { en: chiefNameEn, yo: chiefNameYo || chiefNameEn },
      title: { en: chiefTitleEn, yo: chiefTitleYo || chiefTitleEn },
      quarter: { en: chiefQuarterEn, yo: chiefQuarterYo || chiefQuarterEn },
      order: parseInt(chiefOrder) || 5,
      bio: { en: chiefBioEn || chiefTitleEn, yo: chiefBioYo || chiefBioEn || chiefTitleEn },
      responsibilities: { en: chiefRespEn || chiefTitleEn, yo: chiefRespYo || chiefRespEn || chiefTitleEn },
      status: chiefStatus,
      createdBy: user?.id,
    });

    setFormSuccessMessage(
      language === 'en'
        ? 'Chief profile saved successfully!'
        : 'A ti tọ́jú àkọọ́lẹ̀ ìjòyè pẹ̀lú àṣeyọrí!'
    );

    // Reset Form
    setChiefNameEn('');
    setChiefNameYo('');
    setChiefTitleEn('');
    setChiefTitleYo('');
    setChiefBioEn('');
    setChiefBioYo('');
    setChiefRespEn('');
    setChiefRespYo('');

    setTimeout(() => {
      setFormSuccessMessage('');
      setShowAddChiefModal(false);
    }, 1800);
  };

  return (
    <div><HubWorkspace moduleId="chiefs"/><details className="container mx-auto px-4 py-6"><summary className="cursor-pointer rounded-lg border bg-muted/30 p-4 font-semibold text-primary">Explore previous cultural reference content and sample layouts</summary>
      <div data-legacy-preview className="flex flex-col min-h-screen">
      <LegacyPreview module="chiefs"/>
      {/* Hero Section */}
      <section className="hero-section relative min-h-[40vh] overflow-hidden">
        <HeroBackdrop src={ifeImages.oranmiyan} alt="Opa Oranmiyan at the Oranmiyan grove" />

        <div className="container relative z-10 mx-auto flex min-h-[40vh] flex-col justify-end px-4 pb-12 pt-12 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
            <Badge className="border-[#d6b86e] bg-[#10382a] text-[#f7e4b3] hover:bg-[#10382a]">
              <Crown className="mr-1.5 h-3.5 w-3.5" />
              {language === 'en' ? 'Traditional Council' : 'Ìgbìmọ̀ Àtijọ́'}
            </Badge>

            <Button
              onClick={() => setShowAddChiefModal(true)}
              size="sm"
              className="bg-[#e0b65e] text-[#142a20] hover:bg-[#efc97b] font-semibold shadow-lg hover:shadow-xl"
            >
              <PlusCircle className="mr-2 h-4 w-4" />
              {t('chiefs.management')}
            </Button>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            {t('chiefs.title')}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-white">{t('chiefs.subtitle')}</p>
        </div>
      </section>

      {/* Directory Section (FR-COM-05) */}
      <section className="container mx-auto px-4 py-12 lg:px-8">
        {/* Search Bar */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={t('chiefs.search')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <p className="text-xs font-semibold text-muted-foreground">
            {language === 'en'
              ? 'Chiefs listed strictly in order of royal precedence.'
              : 'A tọ̀ àwọn ìjòyè nípa ìpìnrọ̀ ọba.'}
          </p>
        </div>

        {/* Chiefs Grid */}
        {filteredChiefs.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border py-20 text-center bg-card">
            <p className="text-muted-foreground">{t('chiefs.noResults')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredChiefs.map((chief) => (
              <Card
                key={chief.id}
                className="group cursor-pointer overflow-hidden border-border/60 shadow-md transition-all hover:-translate-y-1 hover:border-gold/40 hover:shadow-xl"
                onClick={() => setSelectedChief(chief)}
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={chief.image}
                    alt={chief.name[language]}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

                  {/* Order Precedence Badge */}
                  <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-gold to-primary text-sm font-bold text-primary-foreground shadow-lg">
                    #{chief.order}
                  </div>

                  <div className="absolute bottom-0 left-0 right-0 p-4 text-secondary-foreground">
                    <h3 className="font-display text-base font-bold leading-tight">{chief.name[language]}</h3>
                    <p className="mt-0.5 text-xs text-gold/90 font-semibold">{chief.title[language]}</p>
                  </div>
                </div>

                <div className="p-4 space-y-2 bg-card border-t border-border/40">
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                    {chief.bio[language]}
                  </p>
                  <div className="flex items-center justify-between pt-1 text-xs text-muted-foreground border-t border-border/30">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-primary/80" />
                      <span>{chief.quarter[language]}</span>
                    </div>
                    <span className="font-semibold text-primary">{t('chiefs.profile.order')} #{chief.order}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Chief Profile Detail Modal */}
      {selectedChief && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSelectedChief(null)} />
          <Card className="relative z-10 max-h-[90vh] w-full max-w-2xl overflow-y-auto border-gold/30 shadow-2xl">
            <div className="relative aspect-[16/9] overflow-hidden">
              <img src={selectedChief.image} alt={selectedChief.name[language]} className="h-full w-full object-cover" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-3 top-3 bg-secondary/80 text-secondary-foreground hover:bg-secondary rounded-full"
                onClick={() => setSelectedChief(null)}
              >
                <X className="h-5 w-5" />
              </Button>
              <div className="absolute bottom-4 left-4 right-4 text-secondary-foreground">
                <Badge className="mb-2 bg-gold/90 text-gold-foreground font-bold">
                  {t('chiefs.profile.order')} #{selectedChief.order}
                </Badge>
                <h2 className="font-display text-2xl font-bold">{selectedChief.name[language]}</h2>
                <p className="text-gold/90 text-base font-semibold">{selectedChief.title[language]}</p>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="rounded-lg border border-border/60 bg-muted/30 p-3">
                  <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {t('chiefs.profile.quarter')}
                  </div>
                  <div className="mt-1 font-medium">{selectedChief.quarter[language]}</div>
                </div>
                <div className="rounded-lg border border-border/60 bg-muted/30 p-3">
                  <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                    {t('chiefs.profile.order')}
                  </div>
                  <div className="mt-1 font-medium">#{selectedChief.order} in Precedence</div>
                </div>
              </div>

              <div>
                <h3 className="mb-1 font-display text-xs font-bold uppercase tracking-wider text-primary">
                  {t('chiefs.profile.title')}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{selectedChief.bio[language]}</p>
              </div>

              <div>
                <h3 className="mb-1 font-display text-xs font-bold uppercase tracking-wider text-primary">
                  {t('chiefs.profile.responsibilities')}
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{selectedChief.responsibilities[language]}</p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Chief Management & Workflow Dialog (FR-COM-05 & FR-COM-06) */}
      <Dialog open={showAddChiefModal} onOpenChange={setShowAddChiefModal}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl flex items-center gap-2">
              <Crown className="h-6 w-6 text-primary" />
              {t('chiefs.management')}
            </DialogTitle>
            <DialogDescription>
              {language === 'en'
                ? 'Add or update traditional chief profiles with order of precedence and quarter assignment.'
                : 'Ṣe ìgbàsílẹ̀ àkọọ́lẹ̀ ìjòyè pẹ̀lú ìpìnrọ̀ àti àdúgbò.'}
            </DialogDescription>
          </DialogHeader>

          {formSuccessMessage && (
            <div className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 p-3 text-emerald-700 dark:text-emerald-300 font-semibold text-sm flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 shrink-0" />
              {formSuccessMessage}
            </div>
          )}

          <form onSubmit={handleAddChief} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Chief Name (English) *</Label>
                <Input
                  placeholder="e.g. Chief Olayinka Adewoyin"
                  value={chiefNameEn}
                  onChange={(e) => setChiefNameEn(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Chief Name (Yorùbá)</Label>
                <Input
                  placeholder="e.g. Ìjòyè Olayinka Adewoyin"
                  value={chiefNameYo}
                  onChange={(e) => setChiefNameYo(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Chieftaincy Title (English) *</Label>
                <Input
                  placeholder="e.g. Traditional chief title"
                  value={chiefTitleEn}
                  onChange={(e) => setChiefTitleEn(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Chieftaincy Title (Yorùbá)</Label>
                <Input
                  placeholder="e.g. Lowa Ilẹ̀ Ifẹ̀"
                  value={chiefTitleYo}
                  onChange={(e) => setChiefTitleYo(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Quarter (English)</Label>
                <Input value={chiefQuarterEn} onChange={(e) => setChiefQuarterEn(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Order of Precedence *</Label>
                <Input
                  type="number"
                  min="1"
                  max="50"
                  value={chiefOrder}
                  onChange={(e) => setChiefOrder(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Workflow Status *</Label>
                <Select value={chiefStatus} onValueChange={(v) => setChiefStatus(v as any)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="published">Publish Immediately</SelectItem>
                    <SelectItem value="draft">Save as Draft</SelectItem>
                    <SelectItem value="review">Submit for Review</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Biography & Historical Context (English)</Label>
              <Textarea
                placeholder="Detailed bio of chief..."
                value={chiefBioEn}
                onChange={(e) => setChiefBioEn(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>Traditional Responsibilities (English)</Label>
              <Textarea
                placeholder="Specific duties in palace council..."
                value={chiefRespEn}
                onChange={(e) => setChiefRespEn(e.target.value)}
              />
            </div>

            <Button type="submit" className="w-full bg-gradient-to-r from-primary to-gold font-bold">
              Save Chief Profile
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div></details></div>
  );
}
