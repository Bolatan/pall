'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/components/auth-provider';
import { Button } from '@/components/ui/button';
import { sections, editorRoles } from '@/lib/content';

const input = 'w-full rounded-md border bg-background px-3 py-2 text-sm';
const label = (s: string) => s.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());
const blank = (v: any): any => Array.isArray(v) ? [] : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, blank(x)])) : typeof v === 'number' ? 0 : typeof v === 'boolean' ? false : '';

function Field({ name, value, onChange }: { name: string; value: any; onChange: (v: any) => void }) {
  const [json, setJson] = useState(() => JSON.stringify(value, null, 2));
  const [message, setMessage] = useState('');
  if (value && typeof value === 'object' && 'en' in value)
    return <fieldset className="grid gap-2 rounded-md border p-3"><legend className="text-sm font-medium">{label(name)}</legend>
      {['en', 'yo'].map(l => <textarea key={l} aria-label={name + ' ' + l} placeholder={l === 'en' ? 'English' : 'Yorùbá'} className={input} value={value[l] || ''} onChange={e => onChange({ ...value, [l]: e.target.value })} />)}</fieldset>;
  async function upload(file?: File) {
    if (!file) return;
    const body = new FormData(); body.append('file', file);
    const r = await fetch('/api/content/media', { method: 'POST', body }); const j = await r.json();
    if (r.ok) { onChange(j.url); setMessage('Uploaded.'); } else setMessage(j.error);
  }
  return <label className="grid gap-1 text-sm font-medium">{label(name)}
    {typeof value === 'boolean' ? <input type="checkbox" className="h-5 w-5" checked={value} onChange={e => onChange(e.target.checked)} />
      : typeof value === 'number' ? <input type="number" className={input} value={value} onChange={e => onChange(Number(e.target.value))} />
      : typeof value === 'object' ? <textarea className={input + ' font-mono'} rows={4} value={json} onChange={e => { setJson(e.target.value); try { onChange(JSON.parse(e.target.value)); setMessage(''); } catch { setMessage('Not valid JSON yet; this change is not applied.'); } }} />
      : <textarea className={input} rows={String(value).length > 80 ? 4 : 1} value={value ?? ''} onChange={e => onChange(e.target.value)} />}
    {/image|photo|thumbnail|cover|url/i.test(name) && typeof value === 'string' && <input type="file" accept="image/jpeg,image/png,image/webp" onChange={e => upload(e.target.files?.[0])} />}
    {message && <span role="status">{message}</span>}
  </label>;
}

export default function ContentAdmin() {
  const { user, isLoading } = useAuth();
  const [content, setContent] = useState<Record<string, any[]>>({});
  const [key, setKey] = useState('newsItems');
  const [draft, setDraft] = useState<any>(null);
  const [message, setMessage] = useState('');
  const allowed = !!user && editorRoles.includes(user.role);
  const load = () => fetch('/api/content', { cache: 'no-store' }).then(async r => { const j = await r.json(); if (r.ok) setContent(j.content); else setMessage(j.error); });
  useEffect(() => { if (allowed) void load(); }, [allowed]);
  if (isLoading) return <p className="container p-8">Loading…</p>;
  if (!allowed) return <p className="container p-8">Authorised staff access required. <Link className="underline" href="/login">Sign in</Link></p>;
  const items = content[key] || [];
  const template = items[0] || sections[key]?.[0];
  async function save(next: any[]) {
    const r = await fetch('/api/content', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key, items: next }) });
    const j = await r.json();
    if (!r.ok) { setMessage(j.error); return; }
    setDraft(null); setMessage('Saved. Reload public pages to see the change.'); await load();
  }
  return <div className="container grid gap-5 px-5 py-8">
    <Link href="/admin" className="underline">← Administration (users, roles, moderation)</Link>
    <h1 className="text-3xl font-bold text-primary">Website content</h1>
    <select aria-label="Section" className={input} value={key} onChange={e => { setKey(e.target.value); setDraft(null); }}>{Object.keys(content).map(k => <option key={k} value={k}>{label(k)}</option>)}</select>
    {message && <p role="status" className="rounded-md bg-muted p-3 text-sm">{message}</p>}
    {draft ? <form className="grid gap-4 rounded-xl border p-5" onSubmit={e => { e.preventDefault(); void save(items.some(x => x.id === draft.id) ? items.map(x => x.id === draft.id ? draft : x) : [draft, ...items]); }}>
      {Object.keys(draft).filter(k => k !== 'id').map(k => <Field key={draft.id + k} name={k} value={draft[k]} onChange={v => setDraft((d: any) => ({ ...d, [k]: v }))} />)}
      <div className="flex gap-2"><Button type="submit">Save and publish</Button><Button type="button" variant="outline" onClick={() => setDraft(null)}>Cancel</Button></div>
    </form> : <>
      <Button className="justify-self-start" disabled={!template} onClick={() => setDraft({ ...blank(template), id: crypto.randomUUID(), ...('status' in (template || {}) ? { status: template.status } : {}), ...('accessLevel' in (template || {}) ? { accessLevel: 'public' } : {}) })}>Add item</Button>
      <ul className="grid gap-2">{items.map(x => { const t = x.title ?? x.name ?? x.id; return <li key={x.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"><span>{typeof t === 'object' ? t.en : t}</span><span className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setDraft(structuredClone(x))}>Edit</Button><Button size="sm" variant="destructive" onClick={() => { if (window.confirm('Delete this item?')) void save(items.filter(y => y.id !== x.id)); }}>Delete</Button></span></li>; })}</ul>
    </>}
  </div>;
}
