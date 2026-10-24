'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useApp, ProjectItem } from '@/lib/app-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Building2, Calendar, DollarSign, AlertCircle, CheckCircle2, Plus, ArrowRight, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';

export default function ProjectsPage() {
  const { currentUser, projects, campaigns, addProjectUpdate } = useApp();

  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [updateModalOpen, setUpdateModalOpen] = useState(false);

  const [description, setDescription] = useState('');
  const [amountSpent, setAmountSpent] = useState('1000000');
  const [note, setNote] = useState('');
  const [warningMessage, setWarningMessage] = useState('');

  const isUnionOfficer = currentUser && ['UnionOfficer', 'SuperAdmin'].includes(currentUser.role);

  const handleOpenUpdateModal = (proj: ProjectItem) => {
    setSelectedProject(proj);
    setDescription('');
    setAmountSpent('1000000');
    setNote('');
    setWarningMessage('');
    setUpdateModalOpen(true);
  };

  const handleSaveUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProject || !description.trim() || !amountSpent) return;

    const res = addProjectUpdate(
      selectedProject.id,
      {
        description,
        amountSpent: Number(amountSpent),
        note: note.trim() ? note : undefined,
      },
      currentUser?.name || 'Union Officer',
    );

    if (res.warning) {
      setWarningMessage(res.warning);
      return;
    }

    setUpdateModalOpen(false);
  };

  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative min-h-[35vh] overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/30253011/pexels-photo-30253011.jpeg?auto=compress&cs=tinysrgb&h=800&w=1600"
            alt="Community Projects"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-secondary/85 via-secondary/60 to-background" />
        </div>
        <div className="absolute right-0 top-0 h-full w-2 bg-kente opacity-60" />

        <div className="container relative z-10 mx-auto flex min-h-[35vh] flex-col justify-end px-4 pb-12 lg:px-8">
          <Badge className="mb-4 w-fit border-gold/40 bg-gold/10 text-gold backdrop-blur-sm">
            <Building2 className="mr-1.5 h-3.5 w-3.5" />
            Transparency & Community Projects
          </Badge>
          <h1 className="font-display text-4xl font-bold tracking-tight text-secondary-foreground sm:text-5xl lg:text-6xl">
            Community Infrastructure Projects
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-secondary-foreground/85">
            Follow project progress, budget allocation, spent-to-date figures, and photo updates.
          </p>
        </div>
      </section>

      {/* Projects List */}
      <section className="container mx-auto px-4 py-16 lg:px-8 max-w-6xl">
        <div className="space-y-12">
          {projects.map((project) => {
            const linkedCmp = campaigns.find((c) => c.id === project.linkedCampaignId);

            return (
              <Card key={project.id} className="p-6 md:p-8 border-border/60 shadow-lg">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* Left col: Info & Progress */}
                  <div className="lg:col-span-2 space-y-6">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <Badge className="bg-primary text-primary-foreground">
                          {project.percentComplete}% Completed
                        </Badge>
                        {linkedCmp && (
                          <Button asChild variant="link" size="sm" className="h-auto p-0 text-primary">
                            <Link href="/development">
                              <LinkIcon className="mr-1 h-3.5 w-3.5" />
                              Linked Campaign: {linkedCmp.title}
                            </Link>
                          </Button>
                        )}
                      </div>

                      <h2 className="font-display text-2xl font-bold">{project.title}</h2>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                        {project.description}
                      </p>
                    </div>

                    {/* Progress details */}
                    <div className="p-4 bg-muted/30 rounded-xl border space-y-3">
                      <div className="flex flex-wrap justify-between text-xs font-semibold">
                        <span>Total Budget: ₦{project.budget.toLocaleString()}</span>
                        <span>Spent to Date: ₦{project.spentToDate.toLocaleString()}</span>
                      </div>

                      <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            project.spentToDate > project.budget
                              ? 'bg-destructive'
                              : 'bg-gradient-to-r from-primary to-gold'
                          }`}
                          style={{ width: `${project.percentComplete}%` }}
                        />
                      </div>

                      {project.spentToDate > project.budget && (
                        <div className="text-xs text-destructive font-semibold flex items-center gap-1 mt-1">
                          <AlertCircle className="h-4 w-4" />
                          Budget warning: Spend exceeds allocated budget!
                        </div>
                      )}
                    </div>

                    {/* Dated updates timeline (US-17) */}
                    <div className="space-y-3 pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-base flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-primary" />
                          Dated Progress Updates ({project.updates.length})
                        </h3>

                        {isUnionOfficer && (
                          <Button
                            onClick={() => handleOpenUpdateModal(project)}
                            size="sm"
                            className="bg-gold text-gold-foreground font-semibold"
                          >
                            <Plus className="mr-1 h-4 w-4" />
                            Post Project Update (US-18)
                          </Button>
                        )}
                      </div>

                      <div className="space-y-3">
                        {project.updates.map((upd) => (
                          <div key={upd.id} className="p-4 border rounded-lg bg-card text-xs space-y-1">
                            <div className="flex justify-between font-bold text-foreground">
                              <span>{upd.date}</span>
                              <span className="text-primary">+₦{upd.amountSpent.toLocaleString()} spent</span>
                            </div>
                            <p className="text-muted-foreground">{upd.description}</p>
                            {upd.note && (
                              <div className="mt-2 p-2 bg-amber-50 border border-amber-200 text-amber-900 rounded font-medium">
                                <strong>Budget Explanation Note:</strong> {upd.note}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right col: Photos */}
                  <div className="space-y-4">
                    <h3 className="font-display font-bold text-sm uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                      <ImageIcon className="h-4 w-4 text-gold" />
                      Project Site Photos
                    </h3>
                    <div className="grid grid-cols-1 gap-3">
                      {project.photos.map((photo, i) => (
                        <div key={i} className="relative aspect-video overflow-hidden rounded-xl border shadow-sm">
                          <img
                            src={photo}
                            alt={project.title}
                            className="h-full w-full object-cover"
                            loading="lazy"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Post Update Modal (US-18) */}
      <Dialog open={updateModalOpen} onOpenChange={setUpdateModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Post Project Update</DialogTitle>
          </DialogHeader>

          {selectedProject && (
            <form onSubmit={handleSaveUpdate} className="space-y-4 py-2">
              <p className="text-xs text-muted-foreground">
                Project: <strong>{selectedProject.title}</strong>
              </p>

              {warningMessage && (
                <div className="p-3 bg-destructive/10 border border-destructive/30 text-destructive text-xs rounded-md flex items-start gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>{warningMessage}</div>
                </div>
              )}

              <div>
                <Label htmlFor="upd-desc">Progress Description</Label>
                <Textarea
                  id="upd-desc"
                  placeholder="e.g. Installed solar panels and completed site inspection."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  required
                />
              </div>

              <div>
                <Label htmlFor="upd-spend">Additional Amount Spent (₦)</Label>
                <Input
                  id="upd-spend"
                  type="number"
                  value={amountSpent}
                  onChange={(e) => setAmountSpent(e.target.value)}
                  required
                />
              </div>

              <div>
                <Label htmlFor="upd-note">Explanatory Note (Required if spend exceeds budget)</Label>
                <Textarea
                  id="upd-note"
                  placeholder="e.g. Additional piping required due to soil expansion."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={2}
                />
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setUpdateModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="bg-primary">
                  Save Update & Recalculate Spend
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
