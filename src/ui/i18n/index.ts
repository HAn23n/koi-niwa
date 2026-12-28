import type { Language } from '@/domain/settings';
import { useApp } from '../useApp';
import { en } from './en';
import { th, type Messages } from './th';

export const MESSAGES: Record<Language, Messages> = { th, en };
/** Locale for dates and times. */
const LOCALES: Record<Language, string> = { th: 'th-TH', en: 'en-GB' };

export const useMessages = () => MESSAGES[useApp((s) => s.settings.lang)];
export const useLocale = () => LOCALES[useApp((s) => s.settings.lang)];
