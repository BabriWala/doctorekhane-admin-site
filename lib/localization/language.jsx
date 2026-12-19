"use client";
import fallbackEntries from './catalog.json';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const Context = createContext({ language: 'bn', locale: 'bn-BD', enabled: false, t: value => value, setLanguage: () => {}, refresh: async () => {} });
export { getLocale } from "./runtime";
import { normalize, translate, setLanguageRuntime, setTranslationRuntime } from "./runtime";

export function LanguageProvider({ children, title = 'Trusted healthcare' }) {
  const [language, setCurrent] = useState('bn');
  const [catalog, setCatalog] = useState({ enabled: false, entries: [], defaultLanguage: 'bn' });
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/translations/catalog', { cache: 'no-store', signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error('Catalog unavailable');
      const next = await response.json();
      let saved; try { saved = localStorage.getItem('doctor-ekhane-language'); } catch {}
      const preferred = ['en', 'bn'].includes(saved) ? saved : next.defaultLanguage;
      setCurrent(preferred); setLanguageRuntime(preferred);
      setCatalog(next); setReady(true); setFailed(false);
     } catch {
      let saved; try { saved = localStorage.getItem('doctor-ekhane-language'); } catch {}
      const preferred = ['en', 'bn'].includes(saved) ? saved : 'bn';
      setCurrent(preferred); setLanguageRuntime(preferred);
      setCatalog(current => current.entries.length ? current : { enabled: true, defaultLanguage: 'bn', entries: fallbackEntries });
      setReady(true); setFailed(true);
    }
  }, []);
  useEffect(() => { refresh(); const onFocus = () => refresh(); window.addEventListener('focus', onFocus); return () => window.removeEventListener('focus', onFocus); }, [refresh]);
  const setLanguage = useCallback(value => {
    if (!['en', 'bn'].includes(value)) return;
    setCurrent(value); setLanguageRuntime(value);
    try { localStorage.setItem('doctor-ekhane-language', value); } catch {}
    document.cookie = `doctor-ekhane-language=${value};path=/;max-age=31536000;SameSite=Lax`;
  }, []);
  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = 'ltr';
    document.querySelectorAll('[data-localized-validity]').forEach(field => { field.setCustomValidity(''); delete field.dataset.localizedValidity; });
    const onStorage = event => { if (event.key === 'doctor-ekhane-language' && ['en', 'bn'].includes(event.newValue)) { setCurrent(event.newValue); setLanguageRuntime(event.newValue); } };
    window.addEventListener('storage', onStorage); return () => window.removeEventListener('storage', onStorage);
  }, [language]);
  const entries = useMemo(() => {
    const result = new Map(catalog.entries.map(entry => [normalize(entry.source), entry]));
    for (const entry of catalog.entries) for (const language of ['en', 'bn']) if (entry[language] && !result.has(normalize(entry[language]))) result.set(normalize(entry[language]), entry);
    return result;
  }, [catalog.entries]);
  setTranslationRuntime(entries, catalog.enabled, catalog.periods);
  const t = useCallback((value, variables) => translate(value, language, entries, catalog.enabled, variables), [language, entries, catalog.enabled]);
  useEffect(() => {
    if (ready) document.title = `${t('ডাক্তার এখানে')} | ${t(title)}`;
  }, [ready, t, title]);
  const context = useMemo(() => ({ language, locale: language === 'en' ? 'en-GB' : 'bn-BD', enabled: catalog.enabled, setLanguage, t, refresh }), [language, catalog.enabled, setLanguage, t, refresh]);
  if (!ready) return <div role="status" className="flex min-h-screen items-center justify-center p-6 text-center"><div>{failed ? <><p>{language === 'bn' ? 'ভাষার তথ্য লোড করা যায়নি।' : 'Language settings could not be loaded.'}</p><button type="button" className="mt-4 rounded border px-5 py-2" onClick={refresh}>{language === 'bn' ? 'আবার চেষ্টা করুন' : 'Try again'}</button></> : <span aria-label={language === 'bn' ? 'লোড হচ্ছে' : 'Loading'} className="block h-8 w-8 animate-spin rounded-full border-4 border-sky-200 border-t-sky-700" />}</div></div>;
  return <Context.Provider value={context}><div className="contents" onInputCapture={event => { if (event.target.dataset?.localizedValidity) { event.target.setCustomValidity(''); delete event.target.dataset.localizedValidity; } }} onChangeCapture={event => { if (event.target.dataset?.localizedValidity) { event.target.setCustomValidity(''); delete event.target.dataset.localizedValidity; } }} onInvalidCapture={event => {
    if (!catalog.enabled || !event.target.validity || event.target.validity.customError) return;
    const field = event.target;
    const message = field.validity.valueMissing ? 'Please complete this field.' : field.validity.typeMismatch && field.type === 'email' ? 'Enter a valid email address.' : field.validity.rangeOverflow || field.validity.rangeUnderflow ? 'Enter a value within the allowed range.' : 'Choose a valid value.';
    field.setCustomValidity(t(message)); field.dataset.localizedValidity = 'true';
  }}>{children}</div></Context.Provider>;
}
export const useLanguage = () => useContext(Context);
export function LanguageSwitcher() {
  const { language, setLanguage, enabled } = useLanguage();
  if (!enabled) return null;
  return <select aria-label={language === 'bn' ? 'ভাষা' : 'Language'} value={language} onChange={event => setLanguage(event.target.value)} className="h-10 max-w-28 rounded-md border border-sky-200 bg-white px-2 text-sm text-sky-900"><option value="en">English</option><option value="bn">বাংলা</option></select>;
}
