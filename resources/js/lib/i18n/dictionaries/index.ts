import type { Dictionary, Locale } from '../types';
import { common } from './common';
import { content } from './content';
import { components } from './components';
import { publicPages } from './public';
import { authPages } from './auth';
import { adminCore } from './admin';
import { adminSystem } from './admin-system';

interface DictionaryModule {
    id: Dictionary;
    en: Dictionary;
}

const modules: DictionaryModule[] = [
    common,
    content,
    components,
    publicPages,
    authPages,
    adminCore,
    adminSystem,
];

function mergeModules(locale: Locale): Dictionary {
    return modules.reduce<Dictionary>((accumulator, module) => {
        return { ...accumulator, ...module[locale] };
    }, {});
}

export const dictionaries: Record<Locale, Dictionary> = {
    id: mergeModules('id'),
    en: mergeModules('en'),
};
