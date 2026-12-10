import React, { useMemo, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AppearanceDiscipline, HomeSectionKey, SiteAppearance, SiteSettings } from '@/types';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import {
    DEFAULT_CONTENT,
    normalizeAppearance,
} from '@/lib/appearance';
import { useContentGroups, useHomeSectionMeta } from '@/lib/appearance-i18n';
import { useI18n } from '@/lib/i18n';
import type { Locale } from '@/lib/i18n';
import {
    DndContext,
    DragEndEvent,
    KeyboardSensor,
    PointerSensor,
    closestCenter,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    SortableContext,
    arrayMove,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
    Save, Settings, Globe, Shield, LayoutTemplate, GripVertical, RotateCcw, Type, Plus, Trash2,
} from 'lucide-react';

interface SettingsPageProps {
    settings?: SiteSettings;
}

interface SortableSectionRowProps {
    id: HomeSectionKey;
    label: string;
    description: string;
    isVisible: boolean;
    onToggleVisibility: (key: HomeSectionKey) => void;
}

function SortableSectionRow({
    id,
    label,
    description,
    isVisible,
    onToggleVisibility,
}: SortableSectionRowProps) {
    const { t } = useI18n();
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    return (
        <li
            ref={setNodeRef}
            style={style}
            className={`flex items-center gap-3 p-3.5 rounded-xl bg-[#eae1cf]/60 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b] ${
                isDragging ? 'opacity-70 shadow-lg' : ''
            }`}
        >
            <button
                type="button"
                {...attributes}
                {...listeners}
                className="h-11 w-9 shrink-0 inline-flex items-center justify-center rounded-lg text-[#5c574b] dark:text-[#a79e8b] hover:text-[#171712] hover:bg-white dark:hover:text-white dark:hover:bg-[#27332b] cursor-grab touch-none"
                aria-label={t('adminSystem.settings.dragAria', { label })}
            >
                <GripVertical className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex-1 min-w-0">
                <span className="block text-xs font-semibold text-[#171712] dark:text-white">
                    {label}
                </span>
                <span className="block text-xs text-[#5c574b] dark:text-[#a79e8b]">
                    {description}
                </span>
            </div>

            <label className="min-h-[44px] shrink-0 inline-flex items-center gap-2 text-xs font-semibold text-[#171712] dark:text-[#e8dfce]">
                <input
                    type="checkbox"
                    checked={isVisible}
                    onChange={() => onToggleVisibility(id)}
                    className="h-5 w-5 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f]"
                />
                <span>{t('adminSystem.settings.showLabel')}</span>
            </label>
        </li>
    );
}

const SELECT_CLASS =
    'w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm p-3 focus:border-[#8a6a2f] dark:focus:border-[#d6bc80]';

const TEXTAREA_CLASS =
    'w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] placeholder-[#7a7467] dark:placeholder-[#9a9283] text-sm p-3 focus:border-[#8a6a2f] dark:focus:border-[#d6bc80]';

const FIELD_LABEL_CLASS = 'block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]';
const FIELD_HELP_CLASS = 'text-xs text-[#5c574b] dark:text-[#a79e8b]';
const FIELD_ERROR_CLASS = 'text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]';

interface ContentTextFieldProps {
    path: string;
    label: string;
    value: string;
    onChange: (value: string) => void;
    error?: string;
    hint?: string;
    max: number;
    multiline?: boolean;
}

function ContentTextField({
    path,
    label,
    value,
    onChange,
    error,
    hint,
    max,
    multiline,
}: ContentTextFieldProps) {
    const id = `content-${path}`;

    if (multiline) {
        return (
            <div className="space-y-1.5">
                <label htmlFor={id} className={FIELD_LABEL_CLASS}>
                    {label}
                </label>
                <textarea
                    id={id}
                    rows={3}
                    maxLength={max}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    aria-invalid={error ? true : undefined}
                    className={TEXTAREA_CLASS}
                />
                {hint && <p className={FIELD_HELP_CLASS}>{hint}</p>}
                {error && (
                    <p role="alert" className={FIELD_ERROR_CLASS}>
                        {error}
                    </p>
                )}
            </div>
        );
    }

    return (
        <Input
            label={label}
            id={id}
            maxLength={max}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            error={error}
            helperText={hint}
        />
    );
}

interface ContentListFieldProps {
    path: string;
    label: string;
    hint?: string;
    items: string[];
    onChange: (items: string[]) => void;
    error?: string;
}

function ContentListField({ path, label, hint, items, onChange, error }: ContentListFieldProps) {
    const id = `content-${path}`;

    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className={FIELD_LABEL_CLASS}>
                {label}
            </label>
            <textarea
                id={id}
                rows={6}
                value={items.join('\n')}
                onChange={(e) => onChange(e.target.value.split('\n'))}
                aria-invalid={error ? true : undefined}
                className={TEXTAREA_CLASS}
            />
            {hint && <p className={FIELD_HELP_CLASS}>{hint}</p>}
            {error && (
                <p role="alert" className={FIELD_ERROR_CLASS}>
                    {error}
                </p>
            )}
        </div>
    );
}

interface ContentDisciplinesFieldProps {
    path: string;
    label: string;
    hint?: string;
    items: AppearanceDiscipline[];
    onChange: (items: AppearanceDiscipline[]) => void;
    error?: string;
}

function ContentDisciplinesField({
    path,
    label,
    hint,
    items,
    onChange,
    error,
}: ContentDisciplinesFieldProps) {
    const { t } = useI18n();

    const updateItem = (index: number, patch: Partial<AppearanceDiscipline>) => {
        onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
    };

    return (
        <div className="space-y-3">
            <div className="space-y-1">
                <span className={FIELD_LABEL_CLASS}>{label}</span>
                {hint && <p className={FIELD_HELP_CLASS}>{hint}</p>}
            </div>

            <ul className="space-y-3 list-none p-0">
                {items.map((item, index) => (
                    <li
                        key={index}
                        className="space-y-3 p-3.5 rounded-xl bg-[#eae1cf]/60 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b]"
                    >
                        <div className="flex items-center justify-between gap-3">
                            <span className="font-mono text-xs font-bold text-[#7a5d29] dark:text-[#d6bc80]">
                                {String(index + 1).padStart(2, '0')}
                            </span>
                            <button
                                type="button"
                                onClick={() => onChange(items.filter((_, i) => i !== index))}
                                className="h-11 w-11 inline-flex items-center justify-center rounded-lg text-[#5c574b] hover:text-[#991B1B] hover:bg-white dark:text-[#a79e8b] dark:hover:text-[#FDA4AF] dark:hover:bg-[#27332b]"
                                aria-label={t('adminSystem.settings.removePillarAria', { index: index + 1 })}
                            >
                                <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                        </div>

                        <Input
                            label={t('adminSystem.settings.pillarTitle')}
                            value={item.title}
                            maxLength={120}
                            onChange={(e) => updateItem(index, { title: e.target.value })}
                        />

                        <div className="space-y-1.5">
                            <label htmlFor={`content-${path}-${index}-desc`} className={FIELD_LABEL_CLASS}>
                                {t('adminSystem.settings.pillarDescription')}
                            </label>
                            <textarea
                                id={`content-${path}-${index}-desc`}
                                rows={2}
                                maxLength={400}
                                value={item.description}
                                onChange={(e) => updateItem(index, { description: e.target.value })}
                                className={TEXTAREA_CLASS}
                            />
                        </div>
                    </li>
                ))}
            </ul>

            <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onChange([...items, { title: '', description: '' }])}
                leftIcon={<Plus className="h-4 w-4" />}
            >
                {t('adminSystem.settings.addPillar')}
            </Button>

            {error && (
                <p role="alert" className={FIELD_ERROR_CLASS}>
                    {error}
                </p>
            )}
        </div>
    );
}

export default function SettingsManagement({ settings }: SettingsPageProps) {
    const { t } = useI18n();
    const [contentLocale, setContentLocale] = useState<Locale>('id');
    const contentGroups = useContentGroups();
    const homeSectionMeta = useHomeSectionMeta();

    const { data, setData, post, processing, errors, recentlySuccessful } = useForm({
        site_name: settings?.site_name || 'Ayondev Portofolio',
        site_headline: settings?.site_headline || 'Senior Software Architect & Full-Stack Engineer',
        contact_email: settings?.contact_email || 'contact@ayondev.com',
        maintenance_mode: settings?.maintenance_mode || false,
        allow_public_registration: settings?.allow_public_registration || false,
        meta_title: settings?.meta_title || 'Ayondev | Portofolio & Blog Teknis',
        meta_description:
            settings?.meta_description ||
            'Platform portofolio profesional dan publikasi arsitektur perangkat lunak.',
    });

    const initialAppearance = useMemo<SiteAppearance>(
        () => normalizeAppearance(settings?.appearance),
        [settings?.appearance],
    );

    const {
        data: appearance,
        setData: setAppearance,
        post: saveAppearance,
        processing: savingAppearance,
        errors: appearanceErrors,
        recentlySuccessful: appearanceSaved,
    } = useForm<SiteAppearance>(initialAppearance);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/settings');
    };

    const handleAppearanceSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        saveAppearance('/admin/settings/appearance');
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        if (!over || active.id === over.id) return;

        const oldIndex = appearance.section_order.indexOf(active.id as HomeSectionKey);
        const newIndex = appearance.section_order.indexOf(over.id as HomeSectionKey);
        if (oldIndex === -1 || newIndex === -1) return;

        setAppearance('section_order', arrayMove(appearance.section_order, oldIndex, newIndex));
    };

    const toggleSectionVisibility = (key: HomeSectionKey) => {
        const next = appearance.hidden_sections.includes(key)
            ? appearance.hidden_sections.filter((section) => section !== key)
            : [...appearance.hidden_sections, key];

        setAppearance('hidden_sections', next);
    };

    const resetAppearance = () => {
        setAppearance(normalizeAppearance(null));
    };

    const readPath = (source: unknown, path: string): unknown =>
        path.split('.').reduce<unknown>((acc, segment) => {
            if (acc && typeof acc === 'object' && segment in (acc as Record<string, unknown>)) {
                return (acc as Record<string, unknown>)[segment];
            }
            return undefined;
        }, source);

    const effectiveText = (path: string): string => {
        if (contentLocale === 'en') {
            const translated = readPath(appearance.translations?.en?.content, path);
            return typeof translated === 'string' ? translated : '';
        }

        const customized = readPath(appearance.content, path);
        if (typeof customized === 'string' && customized.trim().length > 0) {
            return customized;
        }
        const fallback = readPath(DEFAULT_CONTENT, path);
        return typeof fallback === 'string' ? fallback : '';
    };

    const effectiveItems = (path: string): string[] => {
        if (contentLocale === 'en') {
            const translated = readPath(appearance.translations?.en?.content, path);
            if (Array.isArray(translated)) {
                return translated.filter((item): item is string => typeof item === 'string');
            }

            const source = readPath(appearance.content, path);
            const fallback = Array.isArray(source) ? source : readPath(DEFAULT_CONTENT, path);
            return Array.isArray(fallback) ? fallback.map(() => '') : [];
        }

        const customized = readPath(appearance.content, path);
        if (Array.isArray(customized) && customized.length > 0) {
            return customized.filter((item): item is string => typeof item === 'string');
        }
        const fallback = readPath(DEFAULT_CONTENT, path);
        return Array.isArray(fallback)
            ? fallback.filter((item): item is string => typeof item === 'string')
            : [];
    };

    const effectiveDisciplines = (path: string): AppearanceDiscipline[] => {
        if (contentLocale === 'en') {
            const translated = readPath(appearance.translations?.en?.content, path);
            if (Array.isArray(translated)) {
                return translated.filter(
                    (item): item is AppearanceDiscipline =>
                        typeof item === 'object' &&
                        item !== null &&
                        'title' in item &&
                        'description' in item,
                );
            }

            const source = readPath(appearance.content, path);
            const fallback = Array.isArray(source) ? source : readPath(DEFAULT_CONTENT, path);
            return Array.isArray(fallback)
                ? fallback.map(() => ({ title: '', description: '' }))
                : [];
        }

        const customized = readPath(appearance.content, path);
        if (Array.isArray(customized) && customized.length > 0) {
            return customized as AppearanceDiscipline[];
        }
        const fallback = readPath(DEFAULT_CONTENT, path);
        return Array.isArray(fallback) ? (fallback as AppearanceDiscipline[]) : [];
    };

    const updateContentPath = (source: SiteAppearance['content'], path: string, value: unknown) => {
        const [section, field] = path.split('.');

        switch (section) {
            case 'nav':
                return { ...source, nav: { ...source.nav, [field]: value } };
            case 'hero':
                return { ...source, hero: { ...source.hero, [field]: value } };
            case 'expertise':
                return { ...source, expertise: { ...source.expertise, [field]: value } };
            case 'projects':
                return { ...source, projects: { ...source.projects, [field]: value } };
            case 'credentials':
                return { ...source, credentials: { ...source.credentials, [field]: value } };
            case 'articles':
                return { ...source, articles: { ...source.articles, [field]: value } };
            case 'footer':
                return { ...source, footer: { ...source.footer, [field]: value } };
            default:
                return source;
        }
    };

    const updateContent = (path: string, value: unknown) => {
        if (contentLocale === 'en') {
            const englishContent = appearance.translations?.en?.content ?? appearance.content;
            setAppearance('translations', {
                ...appearance.translations,
                en: {
                    ...appearance.translations?.en,
                    content: updateContentPath(englishContent as SiteAppearance['content'], path, value),
                },
            });
            return;
        }

        setAppearance('content', updateContentPath(appearance.content, path, value));
    };

    const contentError = (path: string): string | undefined => {
        const grouped = appearanceErrors as unknown as Record<string, string | undefined>;
        return grouped[`content.${path}`];
    };

    return (
        <AdminLayout
            title={t('adminSystem.settings.title')}
            description={t('adminSystem.settings.description')}
            actions={
                <Button
                    size="sm"
                    onClick={handleSubmit}
                    isLoading={processing}
                    disabled={processing}
                    leftIcon={<Save className="h-4 w-4" />}
                >
                    {t('adminSystem.settings.save')}
                </Button>
            }
        >
            <Head title={t('adminSystem.settings.title')} />

            <div className="space-y-6 max-w-4xl">
                {recentlySuccessful && (
                    <Alert variant="success" title={t('adminSystem.settings.savedTitle')}>
                        {t('adminSystem.settings.savedBody')}
                    </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <Card className="space-y-4">
                        <h2 className="text-base font-bold text-[#171712] dark:text-white flex items-center gap-2">
                            <Settings className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                            <span>{t('adminSystem.settings.generalTitle')}</span>
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input
                                label={t('adminSystem.settings.siteName')}
                                value={data.site_name}
                                onChange={(e) => setData('site_name', e.target.value)}
                                error={errors.site_name}
                                required
                            />
                            <Input
                                label={t('adminSystem.settings.contactEmail')}
                                type="email"
                                value={data.contact_email}
                                onChange={(e) => setData('contact_email', e.target.value)}
                                error={errors.contact_email}
                                required
                            />
                        </div>

                        <Input
                            label={t('adminSystem.settings.headline')}
                            value={data.site_headline}
                            onChange={(e) => setData('site_headline', e.target.value)}
                            error={errors.site_headline}
                        />
                    </Card>

                    <Card className="space-y-4">
                        <h2 className="text-base font-bold text-[#171712] dark:text-white flex items-center gap-2">
                            <Globe className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                            <span>{t('adminSystem.settings.seoTitle')}</span>
                        </h2>

                        <Input
                            label={t('adminSystem.settings.metaTitle')}
                            value={data.meta_title}
                            onChange={(e) => setData('meta_title', e.target.value)}
                            error={errors.meta_title}
                        />

                        <div className="space-y-1.5">
                            <label
                                htmlFor="settings-meta-description"
                                className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                            >
                                {t('adminSystem.settings.metaDescription')}
                            </label>
                            <textarea
                                id="settings-meta-description"
                                rows={3}
                                value={data.meta_description}
                                onChange={(e) => setData('meta_description', e.target.value)}
                                placeholder={t('adminSystem.settings.metaDescriptionPlaceholder')}
                                className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] placeholder-[#7a7467] dark:placeholder-[#9a9283] text-sm p-3 focus:border-[#8a6a2f] dark:focus:border-[#d6bc80]"
                            />
                            {errors.meta_description && (
                                <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                    {errors.meta_description}
                                </p>
                            )}
                        </div>
                    </Card>

                    <Card className="space-y-4">
                        <h2 className="text-base font-bold text-[#171712] dark:text-white flex items-center gap-2">
                            <Shield className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                            <span>{t('adminSystem.settings.securityTitle')}</span>
                        </h2>

                        <div className="space-y-3">
                            <label className="min-h-[52px] flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#eae1cf]/60 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b]">
                                <div>
                                    <span className="text-xs font-semibold text-[#171712] dark:text-white block">
                                        {t('adminSystem.settings.maintenanceLabel')}
                                    </span>
                                    <span className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                        {t('adminSystem.settings.maintenanceHelp')}
                                    </span>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={data.maintenance_mode}
                                    onChange={(e) => setData('maintenance_mode', e.target.checked)}
                                    className="h-5 w-5 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f]"
                                />
                            </label>

                            <label className="min-h-[52px] flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#eae1cf]/60 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b]">
                                <div>
                                    <span className="text-xs font-semibold text-[#171712] dark:text-white block">
                                        {t('adminSystem.settings.registrationLabel')}
                                    </span>
                                    <span className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                        {t('adminSystem.settings.registrationHelp')}
                                    </span>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={data.allow_public_registration}
                                    onChange={(e) => setData('allow_public_registration', e.target.checked)}
                                    className="h-5 w-5 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f]"
                                />
                            </label>
                        </div>
                    </Card>

                    <div className="flex justify-end">
                        <Button
                            type="submit"
                            size="md"
                            isLoading={processing}
                            disabled={processing}
                            leftIcon={<Save className="h-4 w-4" />}
                        >
                            {t('adminSystem.settings.saveSystem')}
                        </Button>
                    </div>
                </form>

                {appearanceSaved && (
                    <Alert variant="success" title={t('adminSystem.settings.customizationSavedTitle')}>
                        {t('adminSystem.settings.customizationSavedBody')}
                    </Alert>
                )}

                <form onSubmit={handleAppearanceSubmit} className="space-y-6">
                    <Card className="space-y-5">
                        <div className="space-y-1">
                            <h2 className="text-base font-bold text-[#171712] dark:text-white flex items-center gap-2">
                                <LayoutTemplate className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                <span>{t('adminSystem.settings.appearanceTitle')}</span>
                            </h2>
                            <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                {t('adminSystem.settings.appearanceDescription')}
                            </p>
                        </div>
                        <div className="space-y-2">
                            <span className={FIELD_LABEL_CLASS}>{t('adminSystem.settings.contentLanguage')}</span>
                            <div
                                role="group"
                                aria-label={t('adminSystem.settings.contentLanguage')}
                                className="flex flex-wrap gap-2"
                            >
                                {(['id', 'en'] as const).map((locale) => (
                                    <Button
                                        key={locale}
                                        type="button"
                                        variant={contentLocale === locale ? 'primary' : 'outline'}
                                        size="sm"
                                        aria-pressed={contentLocale === locale}
                                        onClick={() => setContentLocale(locale)}
                                    >
                                        {locale === 'id'
                                            ? t('adminSystem.settings.indonesianContent')
                                            : t('adminSystem.settings.englishContent')}
                                    </Button>
                                ))}
                            </div>
                            {contentLocale === 'en' && (
                                <p className={FIELD_HELP_CLASS}>
                                    {t('adminSystem.settings.englishFallback')}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="appearance-motion"
                                    className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                                >
                                    {t('adminSystem.settings.motionLabel')}
                                </label>
                                <select
                                    id="appearance-motion"
                                    value={appearance.motion_intensity}
                                    onChange={(e) =>
                                        setAppearance('motion_intensity', e.target.value as SiteAppearance['motion_intensity'])
                                    }
                                    className={SELECT_CLASS}
                                >
                                    <option value="full">{t('adminSystem.settings.motionFull')}</option>
                                    <option value="subtle">{t('adminSystem.settings.motionSubtle')}</option>
                                    <option value="off">{t('adminSystem.settings.motionOff')}</option>
                                </select>
                                <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                    {t('adminSystem.settings.motionHelp')}
                                </p>
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="appearance-portrait"
                                    className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                                >
                                    {t('adminSystem.settings.portraitLabel')}
                                </label>
                                <select
                                    id="appearance-portrait"
                                    value={appearance.hero_portrait_position}
                                    onChange={(e) =>
                                        setAppearance('hero_portrait_position', e.target.value as SiteAppearance['hero_portrait_position'])
                                    }
                                    className={SELECT_CLASS}
                                >
                                    <option value="right">{t('adminSystem.settings.portraitRight')}</option>
                                    <option value="left">{t('adminSystem.settings.portraitLeft')}</option>
                                    <option value="hidden">{t('adminSystem.settings.portraitHidden')}</option>
                                </select>
                                <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                    {t('adminSystem.settings.portraitHelp')}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3">
                            <label className="min-h-[52px] flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#eae1cf]/60 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b]">
                                <div>
                                    <span className="text-xs font-semibold text-[#171712] dark:text-white block">
                                        {t('adminSystem.settings.section3dLabel')}
                                    </span>
                                    <span className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                        {t('adminSystem.settings.section3dHelp')}
                                    </span>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={appearance.enable_section_3d}
                                    onChange={(e) => setAppearance('enable_section_3d', e.target.checked)}
                                    className="h-5 w-5 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f]"
                                />
                            </label>

                            <label className="min-h-[52px] flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#eae1cf]/60 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b]">
                                <div>
                                    <span className="text-xs font-semibold text-[#171712] dark:text-white block">
                                        {t('adminSystem.settings.ambient3dLabel')}
                                    </span>
                                    <span className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                        {t('adminSystem.settings.ambient3dHelp')}
                                    </span>
                                </div>
                                <input
                                    type="checkbox"
                                    checked={appearance.enable_ambient_3d}
                                    onChange={(e) => setAppearance('enable_ambient_3d', e.target.checked)}
                                    className="h-5 w-5 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f]"
                                />
                            </label>
                        </div>
                    </Card>

                    <Card className="space-y-4">
                        <div className="space-y-1">
                            <h2 className="text-sm font-bold text-[#171712] dark:text-white">
                                {t('adminSystem.settings.orderTitle')}
                            </h2>
                            <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                {t('adminSystem.settings.orderHelp')}
                            </p>
                        </div>

                        <DndContext
                            sensors={sensors}
                            collisionDetection={closestCenter}
                            onDragEnd={handleDragEnd}
                        >
                            <SortableContext
                                items={appearance.section_order}
                                strategy={verticalListSortingStrategy}
                            >
                                <ul className="space-y-2.5 list-none p-0">
                                    {appearance.section_order.map((key) => {
                                        const meta = homeSectionMeta.find((section) => section.key === key);
                                        return (
                                            <SortableSectionRow
                                                key={key}
                                                id={key}
                                                label={meta?.label ?? key}
                                                description={meta?.description ?? ''}
                                                isVisible={!appearance.hidden_sections.includes(key)}
                                                onToggleVisibility={toggleSectionVisibility}
                                            />
                                        );
                                    })}
                                </ul>
                            </SortableContext>
                        </DndContext>

                        {appearanceErrors.section_order && (
                            <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                {appearanceErrors.section_order}
                            </p>
                        )}
                    </Card>

                    {contentGroups.map((group) => (
                        <Card key={group.key} className="space-y-4">
                            <div className="space-y-1">
                                <h2 className="text-sm font-bold text-[#171712] dark:text-white flex items-center gap-2">
                                    <Type className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                    <span>{group.title}</span>
                                </h2>
                                <p className={FIELD_HELP_CLASS}>{group.description}</p>
                            </div>

                            {group.fields.map((field) => {
                                if (field.kind === 'list') {
                                    return (
                                        <ContentListField
                                            key={field.path}
                                            path={field.path}
                                            label={field.label}
                                            hint={field.hint}
                                            items={effectiveItems(field.path)}
                                            onChange={(items) => updateContent(field.path, items)}
                                            error={contentError(field.path)}
                                        />
                                    );
                                }

                                if (field.kind === 'disciplines') {
                                    return (
                                        <ContentDisciplinesField
                                            key={field.path}
                                            path={field.path}
                                            label={field.label}
                                            hint={field.hint}
                                            items={effectiveDisciplines(field.path)}
                                            onChange={(items) => updateContent(field.path, items)}
                                            error={contentError(field.path)}
                                        />
                                    );
                                }

                                return (
                                    <ContentTextField
                                        key={field.path}
                                        path={field.path}
                                        label={field.label}
                                        value={effectiveText(field.path)}
                                        onChange={(value) => updateContent(field.path, value)}
                                        error={contentError(field.path)}
                                        hint={field.hint}
                                        max={field.max}
                                        multiline={field.kind === 'textarea'}
                                    />
                                );
                            })}
                        </Card>
                    ))}

                    <div className="flex flex-wrap items-center justify-end gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            size="md"
                            onClick={resetAppearance}
                            disabled={savingAppearance}
                            leftIcon={<RotateCcw className="h-4 w-4" />}
                        >
                            {t('adminSystem.settings.resetDefault')}
                        </Button>
                        <Button
                            type="submit"
                            size="md"
                            isLoading={savingAppearance}
                            disabled={savingAppearance}
                            leftIcon={<Save className="h-4 w-4" />}
                        >
                            {t('adminSystem.settings.saveCustomization')}
                        </Button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
