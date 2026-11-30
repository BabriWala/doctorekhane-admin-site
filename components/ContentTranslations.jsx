"use client";
import { useEffect, useRef, useState } from 'react';
import api from '@/lib/api';
import { useLanguage } from '@/lib/localization/language';
import { Textarea } from '@/components/ui/textarea';

const normalize = value => String(value).replace(/\s+/g, ' ').trim();
export function useContentTranslations(values, fields, group) {
  const { t, refresh } = useLanguage();
  const [rows, setRows] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loaded, setLoaded] = useState({});
  const [retry, setRetry] = useState(0);
  const rowsRef = useRef(rows); rowsRef.current = rows;
  const sources = [];
  for (const [path, label, split] of fields) {
    const value = path === '$name' ? [values?.firstName, values?.middleName, values?.lastName].filter(Boolean).join(' ') : path.split('.').reduce((v, k) => v?.[k], values);
    const parts = Array.isArray(value) ? value : typeof value === 'string' ? (split === 'list' ? value.split(',') : split === 'lines' ? value.split(/\r?\n/) : [value]) : [];
    parts.map(normalize).filter(Boolean).forEach((source, index) => {
      if (!sources.some(row => row.source === source)) sources.push({ source, label, number: parts.length > 1 ? index + 1 : null });
    });
  }
  const signature = JSON.stringify(sources.map(row => row.source));
  useEffect(() => {
    let cancelled = false;
    const timer = setTimeout(async () => {
      if (!sources.length) return;
      try {
        const { data } = await api.post('/translations/lookup', { sources: JSON.parse(signature) });
        if (!cancelled) { setLoaded(current => ({ ...current, ...Object.fromEntries(JSON.parse(signature).map(source => [source, true])) })); setRows(current => {
          const next = { ...current };
          for (const entry of data.data) if (!current[entry.source]?.dirty) next[entry.source] = entry;
          return next;
        }); }
      } catch { if (!cancelled) setError('Could not load translations.'); }
    }, 350);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [signature, retry]);
  const defaults = source => /[\u0980-\u09ff]/.test(source) ? { en: '', bn: source } : { en: source, bn: '' };
  const edit = (source, language, value) => setRows(current => ({ ...current, [source]: { ...defaults(source), ...current[source], [language]: value, dirty: true } }));
  const save = async () => {
    setError('');
    const entries = sources.filter(({ source }) => rowsRef.current[source]?.dirty).map(({ source }) => ({ source, ...rowsRef.current[source] }));
    if (fields.some(([path]) => path === '$name')) {
      const parts = [values?.firstName, values?.middleName, values?.lastName].filter(Boolean).map(normalize);
      const source = parts.join(' '), full = rowsRef.current[source];
      const translated = parts.map(part => rowsRef.current[part] || defaults(part));
      if (parts.length > 1 && !full?.dirty && !full?.edited?.bn && parts.some(part => rowsRef.current[part]?.dirty) && translated.every(part => part.en && part.bn)) {
        entries.push({ source, en: translated.map(part => part.en).join(' '), bn: translated.map(part => part.bn).join(' '), revision: full?.revision });
      }
    }
    if (!entries.length) return;
    setSaving(true);
    try {
      const { data } = await api.post('/translations/content', { group, entries: entries.map(({ source, en, bn, revision }) => ({ source, en, bn, revision })) });
      setRows(current => { const next = { ...current }; for (const entry of data.data) next[entry.source] = entry; rowsRef.current = next; return next; });
    } catch (e) { setError(e.response?.data?.message || 'Could not save translation.'); throw e; }
    finally { setSaving(false); }
  };
  const panel = <section className="col-span-full space-y-4 rounded-xl border border-sky-200 bg-sky-50/50 p-4" aria-label={t('Bilingual content')}>
    <h3 className="font-semibold">{t('Bengali translations')}</h3>
    <p className="text-sm text-muted-foreground">{t('Enter the original details above, then add both language versions here. Translations are saved with this form. Leave untouched fields for later.')}</p>
    {!sources.length && <p className="text-sm">{t('Start entering content above to add its Bengali translation.')}</p>}
    {sources.map(({ source, label, number }) => { const row = rows[source] || defaults(source); return <details key={source} className="rounded-lg border bg-white p-3 text-slate-900">
      <summary className="cursor-pointer"><span className="font-medium">{t(label)}{number ? ` ${t(number)}` : ''}</span><span className="ml-2 text-xs text-slate-500">{t(row.en && row.bn ? 'Complete' : 'Needs translation')}</span><span className="mt-1 block truncate text-sm" translate="no">{source.slice(0, 110)}</span></summary>
      <div className="mt-3 grid gap-3 md:grid-cols-2">{['en', 'bn'].map(language => <label key={language} className="space-y-1 text-sm">{t(language === 'en' ? 'English' : 'Bengali')}<Textarea disabled={saving || !loaded[source]} lang={language} translate="no" aria-label={`${t(label)}${number ? ` ${number}` : ''} — ${t(language === 'en' ? 'English' : 'Bengali')}`} rows={source.length > 160 ? 5 : 2} value={row[language] || ''} onChange={e => edit(source, language, e.target.value)} /></label>)}</div>
    </details>; })}
    {error && <div role="alert" className="space-y-2 text-sm text-red-700"><p>{t(error)}</p><button type="button" className="underline" onClick={() => { if (Object.values(rows).some(row => row.dirty) && !window.confirm(t('Reload saved translations and discard unsaved translation edits?'))) return; setRows({}); setLoaded({}); setError(''); setRetry(value => value + 1); }}>{t('Reload saved translations')}</button></div>}
  </section>;
  const sync = async () => {
    try { await api.post('/translations/scan'); await refresh(); }
    catch { /* The next catalog refresh retries publication; the content itself is saved. */ }
  };
  return { save, sync, panel };
}
