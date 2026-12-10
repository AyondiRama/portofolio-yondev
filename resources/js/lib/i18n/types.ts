export type Locale = 'id' | 'en';

export type TranslationValue = string | { [key: string]: TranslationValue };

export type Dictionary = { [key: string]: TranslationValue };

export interface LocaleDictionaryModule {
    id: Dictionary;
    en: Dictionary;
}
