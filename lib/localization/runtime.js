let boundaries = ['05:00','12:00','15:00','20:00'];
let currentLanguage = 'bn';
let activeEntries = new Map(), activeEnabled = false;
export const localizeError = value => {
  if (!activeEnabled || typeof value !== 'string') return value;
  if (activeEntries.has(normalize(value))) return translate(value, currentLanguage, activeEntries, true);
  return currentLanguage === 'bn' ? 'অনুরোধটি সম্পন্ন হয়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।' : 'The request could not be completed. Check the details and try again.';
};
export const getLocale = () => currentLanguage === 'en' ? 'en-GB' : 'bn-BD';
export const normalize = value => String(value).replace(/\s+/g, ' ').trim();
const digits = (value, language) => String(value).replace(/[০-৯]/g, n => String('০১২৩৪৫৬৭৮৯'.indexOf(n))).replace(/[0-9]/g, n => language === 'bn' ? '০১২৩৪৫৬৭৮৯'[Number(n)] : n);
const protectedValue = value => /^(?:https?:\/\/|\/|[^\s@]+@[^\s@]+\.|(?:\+?88)?01\d{9}$|[a-f0-9]{24}$)/i.test(value) || /^(?:A|B|AB|O)[+-]$/.test(value);

export function translate(value, language, entries, enabled, variables) {
  if (Array.isArray(value)) return value.map(item => translate(item, language, entries, enabled));
  if (typeof value === 'number') return enabled ? new Intl.NumberFormat(language === 'bn' ? 'bn-BD' : 'en-GB', { useGrouping: false }).format(value) : value;
  if (typeof value !== 'string' || !value.trim()) return value;
  if (language === 'bn' && /\d{1,2}:\d{2} [AP]M/.test(value)) {
    return value.replace(/(\d{1,2}):(\d{2}) ([AP]M)/g, (clock,h,min,ampm) => {
      const time = String(Number(h)%12 + (ampm === 'PM' ? 12 : 0)).padStart(2,'0') + ':' + min;
      const index = boundaries.findLastIndex(start => start <= time);
      return ['সকাল','দুপুর','বিকেল','রাত'][index < 0 ? 3 : index] + ' ' + digits(clock.slice(0,-3),language);
    });
  }
  let result = value;
  if (enabled && (entries.has(normalize(value)) || !protectedValue(value))) {
    const key = normalize(value), entry = entries.get(key);
    if (entry) result = entry[language] || (language === 'bn' ? 'অনুবাদ প্রস্তুত হচ্ছে' : 'Translation pending');
    else if (/^\d{1,2}:\d{2} (AM|PM)$/.test(value)) result = digits(value.slice(0, -2), language) + (entries.get(value.slice(-2))?.[language] || value.slice(-2));
    else if (/(?:, | \|\| | · | — )/.test(value)) result = value.split(/(, | \|\| | · | — )/).map(part => /^(, | \|\| | · | — )$/.test(part) ? part : translate(part, language, entries, enabled)).join('');
    else if (/\r?\n/.test(value)) result = value.split(/(\r?\n)/).map(part => translate(part, language, entries, enabled)).join('');
    else if (!/[A-Za-z\u0980-\u09ff]/.test(value.replace(/[০-৯]/g, ''))) result = digits(value, language);
    // Names, reference numbers and user-entered text without catalog entries retain their spelling.
  }
  if (variables) result = result.replace(/\{\{(\w+)\}\}/g, (match, key) => key in variables ? String(translate(variables[key], language, entries, enabled) ?? '') : match);
  return result;
}


export function setLanguageRuntime(value) { currentLanguage = value; }
export function setTranslationRuntime(entries, enabled, periods) { if (periods?.length === 4) boundaries = periods; activeEntries = entries; activeEnabled = enabled; }
