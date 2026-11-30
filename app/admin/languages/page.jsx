"use client";
import { useLanguage as useInterfaceLanguage } from "@/lib/localization/language";
import { useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useLanguage } from '@/lib/localization/language';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PaginationBar } from '@/components/ui/pagination-bar';

function TranslationEditor({ entry, onSaved }) {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const [en, setEnglish] = useState(entry.en || ''), [bn, setBengali] = useState(entry.bn || '');
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  const save = async event => {
    event.preventDefault(); setBusy(true); setError('');
    try { await api.put('/translations/' + entry.key, { en, bn, revision: entry.revision }); await onSaved(); }
    catch (e) { setError(e.response?.data?.message || 'Could not save translation.'); }
    finally { setBusy(false); }
  };
  return <form onSubmit={save} className="space-y-3 rounded-xl border bg-white p-4 text-slate-900">
    <div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-medium text-sky-800">{(entry.locations || []).map(location => location.split(' / ').map(part => _t(part)).join(' / ')).join(' · ') || _t(entry.scope === 'content' ? 'Website content' : 'Shared text')}</p><span className={en && bn ? 'text-xs text-green-700' : 'text-xs text-amber-700'}>{_t(en && bn ? 'Complete' : 'Needs translation')}</span></div>
    <p className="line-clamp-2 text-base font-semibold" translate="no">{entry.source}</p>
    <details><summary className="cursor-pointer text-sm font-semibold">{_t("Source and location")}</summary><p className="mt-2 whitespace-pre-wrap break-words text-sm" translate="no">{entry.source}</p></details>
    <div className="grid gap-3 md:grid-cols-2"><label className="space-y-1 text-sm font-medium">{_t("English")}<Textarea lang="en" translate="no" aria-label={_t("English translation")} required rows={4} value={en} onChange={e => setEnglish(e.target.value)} /></label><label className="space-y-1 text-sm font-medium">{_t("Bengali")}<Textarea lang="bn" translate="no" aria-label={_t("Bengali translation")} required rows={4} value={bn} onChange={e => setBengali(e.target.value)} /></label></div>
    {entry.source.includes("{{") && <p className="text-xs text-slate-500">{_t("Keep placeholders such as")} {_t('{{p0}}')}  {_t("unchanged. Edits appear in the selected language.")}</p>}
    {error && <p role="alert" className="text-sm text-red-700">{_t(error)}</p>}<Button disabled={busy} type="submit">{_t(busy ? 'Saving...' : 'Save translation')}</Button>
  </form>;
}

export default function LanguagesPage() {
  const { t: _t, locale: _locale } = useInterfaceLanguage();

  const { refresh } = useLanguage(); const { user } = useAuth();
  const superadmin = (user?.account?.role || user?.role) === 'superadmin';
  const [settings, setSettings] = useState(null);
  const [items, setItems] = useState([]), [pagination, setPagination] = useState(null), [page, setPage] = useState(1);
  const [groups, setGroups] = useState([]), [group, setGroup] = useState('');
  const [search, setSearch] = useState(''), [scope, setScope] = useState(''), [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false), [message, setMessage] = useState('');
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const loadSettings = async () => { const { data } = await api.get('/translations/settings'); if (alive.current) setSettings(data); };
  const loadEntries = async () => { const { data } = await api.get('/translations', { params: { page, search, scope, group, missing: missing ? 'true' : undefined } }); if (alive.current) { setItems(data.data); setPagination(data.pagination); } };
  useEffect(() => { api.get('/translations/groups').then(({ data }) => setGroups(data.data)).catch(() => setMessage('Could not load translations.')); }, []);
  useEffect(() => { loadSettings().catch(() => setMessage('Could not load language settings.')); }, []);
  useEffect(() => { const timer = setTimeout(() => loadEntries().catch(() => setMessage('Could not load translations.')), 250); return () => clearTimeout(timer); }, [page, search, scope, group, missing]);
  const saveSettings = async event => {
    event.preventDefault(); setBusy(true); setMessage('');
    try { await api.put('/translations/settings', { enabled: settings.enabled, defaultLanguage: settings.defaultLanguage }); await loadSettings(); await refresh(); setMessage('Language settings saved.'); }
    catch (e) { setMessage(e.response?.data?.message || 'Could not save language settings.'); }
    finally { setBusy(false); }
  };
  const scan = async () => { setBusy(true); try { await api.post('/translations/scan'); await loadSettings(); await loadEntries(); setMessage('Published content is ready for translation.'); } catch (e) { setMessage(e.response?.data?.message || 'Could not scan content.'); } finally { setBusy(false); } };
  return <div className="space-y-6"><header><h1 className="text-2xl font-bold">{_t("Languages & Translations")}</h1><p className="mt-2 text-sm text-muted-foreground">{_t("Manage English and Bengali for the website and admin panel.")}</p><p className="mt-2 text-sm text-muted-foreground">{_t("Choose a page or section to find its text. You can also add Bengali translations directly while editing content.")}</p></header>
    {message && <p role="status" className="rounded border bg-sky-50 p-3 text-sm text-sky-950">{_t(message)}</p>}
    {settings && <form onSubmit={saveSettings} className="space-y-4 rounded-xl border p-4"><h2 className="text-lg font-semibold">{_t("Language settings")}</h2><p className="text-sm">{_t("Edit both language versions manually. Complete every interface translation before enabling the language switcher.")}</p>
      <label className="flex items-center gap-2"><input type="checkbox" disabled={!superadmin || busy} checked={settings.enabled} onChange={e => setSettings({ ...settings, enabled: e.target.checked })} />{_t("Enable English and Bengali")}</label>
      <label className="block space-y-2">{_t("Default language")}<select disabled={!superadmin || busy} className="block h-11 w-full rounded border bg-white px-3 text-slate-900" value={settings.defaultLanguage} onChange={e => setSettings({ ...settings, defaultLanguage: e.target.value })}><option value="en">{_t("English")}</option><option value="bn">{_t("Bengali")}</option></select></label>
      {!superadmin && <p className="text-sm">{_t("A superadmin can change language settings. You can edit translations below.")}</p>}{superadmin && <Button type="submit" disabled={busy}>{_t("Save language settings")}</Button>}
    </form>}
    {settings?.coverage && <section className="space-y-3 rounded-xl border p-4"><h2 className="font-semibold">{_t("Translation coverage")}</h2><p>{_t(settings.coverage.complete)} / {_t(settings.coverage.total)}  {_t("complete")}</p><p>{_t(settings.coverage.interfaceMissing)}  {_t("interface entries still need translations")}</p><progress className="w-full" value={settings.coverage.complete} max={settings.coverage.total || 1} /><div className="flex flex-wrap gap-2"><Button disabled={busy} variant="outline" onClick={scan}>{_t("Refresh published content")}</Button></div></section>}
    <section className="space-y-4"><h2 className="text-lg font-semibold">{_t("Edit translations")}</h2><div className="grid gap-3 sm:grid-cols-2"><select aria-label={_t("Page or section")} className="h-10 min-w-0 rounded border bg-white px-3 text-slate-900" value={group} onChange={e => { setGroup(e.target.value); setPage(1); }}><option value="">{_t("All pages and sections")}</option>{groups.map(item => <option key={item} value={item}>{item.split(" / ").map(part => _t(part)).join(" / ")}</option>)}</select><Input aria-label={_t("Search translations")} placeholder={_t("Search source, translation, or location")} value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /><select aria-label={_t("Translation scope")} className="h-10 rounded border bg-white px-3 text-slate-900" value={scope} onChange={e => { setScope(e.target.value); setPage(1); }}><option value="">{_t("All translations")}</option><option value="interface">{_t("Interface text")}</option><option value="content">{_t("Published content")}</option></select><label className="flex items-center gap-2"><input type="checkbox" checked={missing} onChange={e => { setMissing(e.target.checked); setPage(1); }} />{_t("Missing translations only")}</label></div>
      {items.map(entry => <TranslationEditor key={entry.key + ':' + entry.revision} entry={entry} onSaved={async () => { await loadEntries(); await loadSettings(); await refresh(); setMessage('Translation saved.'); }} />)}{items.length === 0 && <p>{_t("No translations match these filters.")}</p>}<PaginationBar pagination={pagination} page={page} onPageChange={setPage} />
    </section></div>;
}
