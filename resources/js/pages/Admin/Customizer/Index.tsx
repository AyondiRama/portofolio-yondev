import React, { useState, useCallback, useMemo } from 'react';
import { router, usePage } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent } from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import type {
    PageProps,
    SiteCustomizations,
    SectionConfig,
    ThemeConfig,
    AccentPreset,
    BorderRadiusPreset,
    MotionLevel,
    SectionSchema,
} from '@/types';
import { useI18n } from '@/lib/i18n';
import { ACCENT_THREE_PALETTE } from '@/lib/customizations';
import {
    GripVertical,
    ChevronUp,
    ChevronDown,
    Eye,
    EyeOff,
    Layout,
    Save,
    RotateCcw,
    Monitor,
    Tablet,
    Smartphone,
    Sparkles,
    Paintbrush,
    Type,
    LayoutGrid,
    Plus,
    X,
    ExternalLink,
} from 'lucide-react';

type TabKey = 'layout' | 'theme' | 'content';
type DevicePreview = 'desktop' | 'tablet' | 'mobile';

interface NavItemConfig {
    id: string;
    label: string;
    href: string;
    visible: boolean;
}

const ACCENT_OPTIONS: { value: AccentPreset; label: string; swatch: string }[] = [
    { value: 'cobalt', label: 'Antique Gold', swatch: '#8a6a2f' },
    { value: 'emerald', label: 'Emerald Green', swatch: '#047857' },
    { value: 'amber', label: 'Amber Gold', swatch: '#B45309' },
    { value: 'teal', label: 'Teal Cyan', swatch: '#0F766E' },
];

const RADIUS_OPTIONS: { value: BorderRadiusPreset; label: string; px: string }[] = [
    { value: 'sharp', label: 'Sharp (0px)', px: '2px' },
    { value: 'studio', label: 'Studio (12px)', px: '12px' },
    { value: 'soft', label: 'Soft (24px)', px: '22px' },
];

const MOTION_OPTIONS: { value: MotionLevel; label: string }[] = [
    { value: 'subtle', label: 'Subtle' },
    { value: 'standard', label: 'Standard' },
    { value: 'cinematic', label: 'Cinematic' },
];

interface SortableSectionProps {
    section: SectionConfig;
    index: number;
    total: number;
    schemas?: Record<string, SectionSchema>;
    onToggleVisibility: (id: string) => void;
    onMoveUp: (index: number) => void;
    onMoveDown: (index: number) => void;
    onChangeLayout: (id: string, layout: string) => void;
    onChangeColumns: (id: string, columns: number) => void;
    locale: string;
}

function SortableSection({
    section,
    index,
    total,
    schemas,
    onToggleVisibility,
    onMoveUp,
    onMoveDown,
    onChangeLayout,
    onChangeColumns,
    locale,
}: SortableSectionProps) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: section.id,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    const schema = schemas?.[section.id];
    const layoutOptions = schema?.layouts ?? {};
    const columnOptions = schema?.columns ?? [1, 2, 3];

    return (
        <div
            ref={setNodeRef}
            style={style}
            className={`flex items-center gap-3 p-3 rounded-lg border ${
                section.visible
                    ? 'bg-white dark:bg-[#111a15] border-[#d6c9b2] dark:border-[#27332b]'
                    : 'bg-[#eae1cf]/50 dark:bg-[#18211b]/50 border-[#d6c9b2]/50 dark:border-[#27332b]/50 opacity-65'
            }`}
        >
            <button
                type="button"
                className="h-10 w-10 flex items-center justify-center rounded-lg text-[#5c574b] dark:text-[#a79e8b] hover:bg-[#eae1cf] dark:hover:bg-[#18211b] touch-none shrink-0"
                aria-label={`Drag ${section.label}`}
                {...attributes}
                {...listeners}
            >
                <GripVertical className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b] shrink-0">
                        {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="text-sm font-semibold text-[#171712] dark:text-white truncate">
                        {section.label}
                    </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    {Object.keys(layoutOptions).length > 1 && (
                        <select
                            value={section.layout}
                            onChange={(e) => onChangeLayout(section.id, e.target.value)}
                            aria-label={`Layout for ${section.label}`}
                            className="h-9 px-2.5 rounded-md border border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15] text-xs text-[#171712] dark:text-[#e8dfce]"
                        >
                            {Object.entries(layoutOptions).map(([key, opt]) => (
                                <option key={key} value={key}>
                                    {locale === 'en' ? opt.en : opt.id}
                                </option>
                            ))}
                        </select>
                    )}

                    {columnOptions.length > 1 && (
                        <select
                            value={section.columns}
                            onChange={(e) => onChangeColumns(section.id, Number(e.target.value))}
                            aria-label={`Columns for ${section.label}`}
                            className="h-9 px-2.5 rounded-md border border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15] text-xs text-[#171712] dark:text-[#e8dfce]"
                        >
                            {columnOptions.map((col) => (
                                <option key={col} value={col}>
                                    {col} col
                                </option>
                            ))}
                        </select>
                    )}
                </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
                <button
                    type="button"
                    onClick={() => onMoveUp(index)}
                    disabled={index === 0}
                    aria-label={`Move ${section.label} up`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#5c574b] dark:text-[#a79e8b] hover:bg-[#eae1cf] dark:hover:bg-[#18211b] disabled:opacity-30"
                >
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={() => onMoveDown(index)}
                    disabled={index === total - 1}
                    aria-label={`Move ${section.label} down`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#5c574b] dark:text-[#a79e8b] hover:bg-[#eae1cf] dark:hover:bg-[#18211b] disabled:opacity-30"
                >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={() => onToggleVisibility(section.id)}
                    aria-label={section.visible ? `Hide ${section.label}` : `Show ${section.label}`}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#5c574b] dark:text-[#a79e8b] hover:bg-[#eae1cf] dark:hover:bg-[#18211b]"
                >
                    {section.visible ? (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                    ) : (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                    )}
                </button>
            </div>
        </div>
    );
}

interface SortableNavRowProps {
    item: NavItemConfig;
    index: number;
    total: number;
    onMoveUp: (index: number) => void;
    onMoveDown: (index: number) => void;
    onToggleVisible: (id: string) => void;
    onUpdateLabel: (id: string, value: string) => void;
}

function SortableNavRow({
    item,
    index,
    total,
    onMoveUp,
    onMoveDown,
    onToggleVisible,
    onUpdateLabel,
}: SortableNavRowProps) {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: item.id,
    });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div
            ref={setNodeRef}
            style={style}
            className="flex flex-wrap sm:flex-nowrap items-center gap-3 p-3 rounded-lg border border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15]"
        >
            <button
                type="button"
                className="h-9 w-9 flex items-center justify-center rounded text-[#5c574b] dark:text-[#a79e8b] hover:bg-[#eae1cf] dark:hover:bg-[#18211b] touch-none shrink-0"
                aria-label={`Drag nav item ${item.label}`}
                {...attributes}
                {...listeners}
            >
                <GripVertical className="h-4 w-4" aria-hidden="true" />
            </button>

            <div className="grid grid-cols-1 gap-2 flex-1 min-w-0">
                <input
                    type="text"
                    value={item.label}
                    onChange={(e) => onUpdateLabel(item.id, e.target.value)}
                    aria-label={`Navigation label for ${item.href}`}
                    placeholder="Label navigasi"
                    className="h-9 px-2.5 rounded-md border border-[#d6c9b2] dark:border-[#27332b] bg-transparent text-xs text-[#171712] dark:text-white"
                />
            </div>

            <span className="text-[11px] font-mono text-[#5c574b] dark:text-[#a79e8b] shrink-0">
                {item.href}
            </span>

            <div className="flex items-center gap-1 shrink-0">
                <button
                    type="button"
                    onClick={() => onMoveUp(index)}
                    disabled={index === 0}
                    aria-label={`Move ${item.label} up`}
                    className="h-8 w-8 inline-flex items-center justify-center rounded text-[#5c574b] dark:text-[#a79e8b] disabled:opacity-30"
                >
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={() => onMoveDown(index)}
                    disabled={index === total - 1}
                    aria-label={`Move ${item.label} down`}
                    className="h-8 w-8 inline-flex items-center justify-center rounded text-[#5c574b] dark:text-[#a79e8b] disabled:opacity-30"
                >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={() => onToggleVisible(item.id)}
                    aria-label={item.visible ? `Hide ${item.label}` : `Show ${item.label}`}
                    className="h-8 w-8 inline-flex items-center justify-center rounded text-[#5c574b] dark:text-[#a79e8b]"
                >
                    {item.visible ? (
                        <Eye className="h-4 w-4" aria-hidden="true" />
                    ) : (
                        <EyeOff className="h-4 w-4" aria-hidden="true" />
                    )}
                </button>
            </div>
        </div>
    );
}

interface CustomizerPageProps {
    customizations: SiteCustomizations;
    defaultCustomizations: SiteCustomizations;
    sectionSchemas: Record<string, Record<string, SectionSchema>>;
}

export default function CustomizerIndex({
    customizations,
    defaultCustomizations,
    sectionSchemas,
}: CustomizerPageProps) {
    const page = usePage<PageProps>();
    const { flash } = page.props;
    const { locale } = useI18n();

    const PAGE_KEYS = useMemo(() => Object.keys(customizations), [customizations]);
    const [selectedPage, setSelectedPage] = useState('home');
    const [activeTab, setActiveTab] = useState<TabKey>('layout');
    const [previewDevice, setPreviewDevice] = useState<DevicePreview>('desktop');
    const [processing, setProcessing] = useState(false);
    const [newTechTag, setNewTechTag] = useState('');

    const globalTheme = useMemo<ThemeConfig>(
        () => ({
            accent_preset: 'cobalt',
            enable_3d: true,
            enable_3d_mobile: true,
            bloom_intensity: 0.85,
            motion_level: 'cinematic',
            smooth_scroll: true,
            border_radius: 'studio',
            ...(customizations.global?.theme_config ?? {}),
        }),
        [customizations.global?.theme_config],
    );

    const [localSections, setLocalSections] = useState<Record<string, SectionConfig[]>>(() => {
        const initial: Record<string, SectionConfig[]> = {};
        for (const key of PAGE_KEYS) {
            initial[key] = [...(customizations[key]?.sections ?? [])];
        }
        return initial;
    });

    const [localTheme, setLocalTheme] = useState<ThemeConfig>(globalTheme);

    const [localContent, setLocalContent] = useState<Record<string, Record<string, unknown>>>(() => {
        const initial: Record<string, Record<string, unknown>> = {};
        for (const key of PAGE_KEYS) {
            initial[key] = JSON.parse(JSON.stringify(customizations[key]?.content ?? {})) as Record<
                string,
                unknown
            >;
        }
        return initial;
    });

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
    );

    const activeSections = localSections[selectedPage] ?? [];
    const navItems: NavItemConfig[] = Array.isArray(localContent.global?.nav_items)
        ? (localContent.global.nav_items as NavItemConfig[])
        : [];
    const techLabels: string[] = Array.isArray(localContent.home?.tech_labels)
        ? (localContent.home.tech_labels as string[])
        : [];

    const handleDragEnd = useCallback(
        (event: DragEndEvent) => {
            const { active, over } = event;
            if (!over || active.id === over.id) return;

            if (selectedPage === 'global') {
                setLocalContent((prev) => {
                    const currentNav = (prev.global?.nav_items as NavItemConfig[]) ?? [];
                    const oldIndex = currentNav.findIndex((s) => s.id === active.id);
                    const newIndex = currentNav.findIndex((s) => s.id === over.id);
                    if (oldIndex === -1 || newIndex === -1) return prev;
                    return {
                        ...prev,
                        global: {
                            ...prev.global,
                            nav_items: arrayMove(currentNav, oldIndex, newIndex),
                        },
                    };
                });
                return;
            }

            setLocalSections((prev) => {
                const sections = prev[selectedPage] ?? [];
                const oldIndex = sections.findIndex((s) => s.id === active.id);
                const newIndex = sections.findIndex((s) => s.id === over.id);
                if (oldIndex === -1 || newIndex === -1) return prev;
                return { ...prev, [selectedPage]: arrayMove(sections, oldIndex, newIndex) };
            });
        },
        [selectedPage],
    );

    const handleToggleVisibility = useCallback(
        (id: string) => {
            setLocalSections((prev) => ({
                ...prev,
                [selectedPage]: (prev[selectedPage] ?? []).map((s) =>
                    s.id === id ? { ...s, visible: !s.visible } : s,
                ),
            }));
        },
        [selectedPage],
    );

    const handleMoveUp = useCallback(
        (index: number) => {
            if (index === 0) return;
            setLocalSections((prev) => ({
                ...prev,
                [selectedPage]: arrayMove(prev[selectedPage] ?? [], index, index - 1),
            }));
        },
        [selectedPage],
    );

    const handleMoveDown = useCallback(
        (index: number) => {
            setLocalSections((prev) => {
                const sections = prev[selectedPage] ?? [];
                if (index >= sections.length - 1) return prev;
                return { ...prev, [selectedPage]: arrayMove(sections, index, index + 1) };
            });
        },
        [selectedPage],
    );

    const handleChangeLayout = useCallback(
        (id: string, layout: string) => {
            setLocalSections((prev) => ({
                ...prev,
                [selectedPage]: (prev[selectedPage] ?? []).map((s) =>
                    s.id === id ? { ...s, layout } : s,
                ),
            }));
        },
        [selectedPage],
    );

    const handleChangeColumns = useCallback(
        (id: string, columns: number) => {
            setLocalSections((prev) => ({
                ...prev,
                [selectedPage]: (prev[selectedPage] ?? []).map((s) =>
                    s.id === id ? { ...s, columns } : s,
                ),
            }));
        },
        [selectedPage],
    );

    const handleNavMove = useCallback((index: number, delta: -1 | 1) => {
        setLocalContent((prev) => {
            const list = [...((prev.global?.nav_items as NavItemConfig[]) ?? [])];
            const target = index + delta;
            if (target < 0 || target >= list.length) return prev;
            return {
                ...prev,
                global: {
                    ...prev.global,
                    nav_items: arrayMove(list, index, target),
                },
            };
        });
    }, []);

    const handleNavToggle = useCallback((id: string) => {
        setLocalContent((prev) => ({
            ...prev,
            global: {
                ...prev.global,
                nav_items: ((prev.global?.nav_items as NavItemConfig[]) ?? []).map((item) =>
                    item.id === id ? { ...item, visible: !item.visible } : item,
                ),
            },
        }));
    }, []);

    const handleNavLabel = useCallback((id: string, value: string) => {
        setLocalContent((prev) => ({
            ...prev,
            global: {
                ...prev.global,
                nav_items: ((prev.global?.nav_items as NavItemConfig[]) ?? []).map((item) =>
                    item.id === id ? { ...item, label: value } : item,
                ),
            },
        }));
    }, []);

    const handleContentChange = useCallback((pageKey: string, field: string, value: string) => {
        setLocalContent((prev) => ({
            ...prev,
            [pageKey]: { ...(prev[pageKey] ?? {}), [field]: value },
        }));
    }, []);

    const handleSave = () => {
        const pages: Record<string, Record<string, unknown>> = {};
        pages.global = {
            theme_config: localTheme,
            content: localContent.global ?? {},
        };

        for (const key of PAGE_KEYS) {
            if (key === 'global') continue;
            pages[key] = {
                sections: localSections[key] ?? [],
                content: localContent[key] ?? {},
            };
        }

        setProcessing(true);
        router.post(
            '/admin/customizer',
            { pages } as unknown as Record<string, never>,
            {
                preserveScroll: true,
                onFinish: () => setProcessing(false),
            },
        );
    };

    const handleReset = () => {
        setProcessing(true);
        router.post(
            '/admin/customizer/reset',
            { page_key: selectedPage },
            {
                preserveScroll: true,
                onSuccess: () => {
                    const defaults = defaultCustomizations[selectedPage];
                    if (defaults) {
                        if (selectedPage === 'global') {
                            setLocalTheme({
                                ...globalTheme,
                                ...(defaults.theme_config ?? {}),
                            });
                        } else {
                            setLocalSections((prev) => ({
                                ...prev,
                                [selectedPage]: [...defaults.sections],
                            }));
                        }
                        setLocalContent((prev) => ({
                            ...prev,
                            [selectedPage]: JSON.parse(JSON.stringify(defaults.content)),
                        }));
                    }
                },
                onFinish: () => setProcessing(false),
            },
        );
    };

    const contentFields = useMemo(() => {
        const pageContent = localContent[selectedPage] ?? {};
        return Object.entries(pageContent)
            .filter(([, val]) => typeof val === 'string')
            .map(([key, val]) => ({ key, value: val as string }));
    }, [localContent, selectedPage]);

    const pageSchemas = sectionSchemas[selectedPage] ?? {};
    const accentHex = ACCENT_THREE_PALETTE[localTheme.accent_preset]?.lightCore ?? '#8a6a2f';
    const previewRadiusPx =
        RADIUS_OPTIONS.find((r) => r.value === localTheme.border_radius)?.px ?? '12px';

    const previewWidthClass =
        previewDevice === 'mobile'
            ? 'max-w-[360px]'
            : previewDevice === 'tablet'
            ? 'max-w-[540px]'
            : 'max-w-full';

    const tabs: { key: TabKey; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
        { key: 'layout', label: locale === 'en' ? 'Layout & Sections' : 'Tata Letak & Bagian', icon: LayoutGrid },
        { key: 'theme', label: locale === 'en' ? '3D, Accent & Motion' : '3D, Aksen & Gerak', icon: Sparkles },
        { key: 'content', label: locale === 'en' ? 'Text & Copy' : 'Teks & Salinan', icon: Type },
    ];

    const previewHref = selectedPage === 'global' || selectedPage === 'home' ? '/' : `/${selectedPage}`;

    return (
        <AdminLayout
            title={locale === 'en' ? 'Visual Customizer Studio' : 'Studio Kustomisasi Visual'}
            description={
                locale === 'en'
                    ? 'Rearrange section layouts, 3D WebGL Bloom, accent colors, navigation order, and every editable text.'
                    : 'Atur tata letak bagian, efek WebGL Bloom 3D, warna aksen, urutan navigasi, serta seluruh salinan teks halaman.'
            }
            actions={
                <div className="flex flex-wrap items-center gap-2">
                    <a
                        href={previewHref}
                        target="_blank"
                        rel="noreferrer"
                        className="min-h-[44px] px-4 rounded-lg border border-[#d6c9b2] dark:border-[#27332b] text-xs font-semibold text-[#171712] dark:text-white hover:bg-[#eae1cf] dark:hover:bg-[#18211b] inline-flex items-center gap-2"
                    >
                        <span>{locale === 'en' ? 'Open Page' : 'Buka Halaman'}</span>
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                    <button
                        type="button"
                        onClick={handleReset}
                        disabled={processing}
                        className="min-h-[44px] px-4 rounded-lg border border-[#d6c9b2] dark:border-[#27332b] text-xs font-semibold text-[#5c574b] dark:text-[#a79e8b] hover:bg-[#eae1cf] dark:hover:bg-[#18211b] inline-flex items-center gap-2"
                    >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reset</span>
                    </button>
                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={processing}
                        className="min-h-[44px] px-5 rounded-lg bg-[#8a6a2f] dark:bg-[#a8853f] text-white dark:text-[#14100a] text-xs font-semibold hover:bg-[#6f5322] dark:hover:bg-[#c0a05e] inline-flex items-center gap-2 disabled:opacity-50"
                    >
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                            {processing
                                ? (locale === 'en' ? 'Saving...' : 'Menyimpan...')
                                : (locale === 'en' ? 'Save Changes' : 'Simpan Perubahan')}
                        </span>
                    </button>
                </div>
            }
        >
            {flash?.success && (
                <div className="mb-4 p-3 rounded-lg bg-[#ECFDF5] dark:bg-[#064E3B]/50 border border-[#A7F3D0] dark:border-[#059669]/60 text-sm text-[#065F46] dark:text-[#34D399]">
                    {flash.success}
                </div>
            )}

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
                {/* Left Controls Panel */}
                <div className="xl:col-span-7 space-y-6">
                    {/* Page Selector */}
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select page">
                        {PAGE_KEYS.map((key) => (
                            <button
                                key={key}
                                type="button"
                                aria-pressed={selectedPage === key}
                                onClick={() => setSelectedPage(key)}
                                className={`min-h-[44px] px-4 rounded-lg text-xs font-semibold capitalize transition-colors ${
                                    selectedPage === key
                                        ? 'bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a]'
                                        : 'bg-[#eae1cf] text-[#5c574b] dark:bg-[#18211b] dark:text-[#a79e8b] hover:text-[#171712] dark:hover:text-white'
                                }`}
                            >
                                {key}
                            </button>
                        ))}
                    </div>

                    {/* Tab Navigation */}
                    <div
                        role="tablist"
                        aria-label="Customizer panels"
                        className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#eae1cf] dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b]"
                    >
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={activeTab === tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`min-h-[44px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                                        activeTab === tab.key
                                            ? 'bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a]'
                                            : 'text-[#5c574b] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:text-white'
                                    }`}
                                >
                                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{tab.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Layout Tab */}
                    {activeTab === 'layout' && (
                        <div role="tabpanel" className="space-y-4">
                            <h3 className="text-sm font-bold text-[#171712] dark:text-white flex items-center gap-2">
                                <Layout className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                {selectedPage === 'global'
                                    ? (locale === 'en' ? 'Navigation Bar Links' : 'Urutan & Label Menu Navigasi')
                                    : locale === 'en'
                                    ? `Sections for "${selectedPage}"`
                                    : `Bagian halaman "${selectedPage}"`}
                            </h3>

                            {selectedPage === 'global' ? (
                                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                                    <SortableContext items={navItems.map((n) => n.id)} strategy={verticalListSortingStrategy}>
                                        <div className="space-y-2">
                                            {navItems.map((item, i) => (
                                                <SortableNavRow
                                                    key={item.id}
                                                    item={item}
                                                    index={i}
                                                    total={navItems.length}
                                                    onMoveUp={(idx) => handleNavMove(idx, -1)}
                                                    onMoveDown={(idx) => handleNavMove(idx, 1)}
                                                    onToggleVisible={handleNavToggle}
                                                    onUpdateLabel={handleNavLabel}
                                                />
                                            ))}
                                        </div>
                                    </SortableContext>
                                </DndContext>
                            ) : activeSections.length > 0 ? (
                                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                                    <SortableContext
                                        items={activeSections.map((s) => s.id)}
                                        strategy={verticalListSortingStrategy}
                                    >
                                        <div className="space-y-2">
                                            {activeSections.map((section, i) => (
                                                <SortableSection
                                                    key={section.id}
                                                    section={section}
                                                    index={i}
                                                    total={activeSections.length}
                                                    schemas={pageSchemas}
                                                    onToggleVisibility={handleToggleVisibility}
                                                    onMoveUp={handleMoveUp}
                                                    onMoveDown={handleMoveDown}
                                                    onChangeLayout={handleChangeLayout}
                                                    onChangeColumns={handleChangeColumns}
                                                    locale={locale}
                                                />
                                            ))}
                                        </div>
                                    </SortableContext>
                                </DndContext>
                            ) : null}
                        </div>
                    )}

                    {/* Theme Tab */}
                    {activeTab === 'theme' && (
                        <div role="tabpanel" className="space-y-6">
                            <h3 className="text-sm font-bold text-[#171712] dark:text-white flex items-center gap-2">
                                <Paintbrush className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                {locale === 'en' ? 'Global Theme, 3D & Motion' : 'Konfigurasi Tema, 3D & Gerak Global'}
                            </h3>

                            <div className="space-y-2">
                                <span className="text-xs font-semibold text-[#171712] dark:text-[#e8dfce] block">
                                    {locale === 'en' ? 'Accent Preset' : 'Warna Aksen'}
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    {ACCENT_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setLocalTheme((th) => ({ ...th, accent_preset: opt.value }))}
                                            className={`min-h-[44px] px-4 rounded-lg text-xs font-semibold inline-flex items-center gap-2 border transition-colors ${
                                                localTheme.accent_preset === opt.value
                                                    ? 'border-[#8a6a2f] dark:border-[#d6bc80] bg-[#f4ecda] dark:bg-[#2b3327]/60'
                                                    : 'border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15]'
                                            }`}
                                        >
                                            <span
                                                className="h-4 w-4 rounded-full shrink-0 border border-white/30"
                                                style={{ backgroundColor: opt.swatch }}
                                                aria-hidden="true"
                                            />
                                            <span className="text-[#171712] dark:text-[#e8dfce]">{opt.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <span className="text-xs font-semibold text-[#171712] dark:text-[#e8dfce] block">
                                    {locale === 'en' ? 'Corner Radius' : 'Radius Sudut'}
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    {RADIUS_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setLocalTheme((th) => ({ ...th, border_radius: opt.value }))}
                                            className={`min-h-[44px] px-4 rounded-lg text-xs font-semibold border transition-colors ${
                                                localTheme.border_radius === opt.value
                                                    ? 'border-[#8a6a2f] dark:border-[#d6bc80] bg-[#f4ecda] dark:bg-[#2b3327]/60 text-[#7a5d29] dark:text-[#d6bc80]'
                                                    : 'border-[#d6c9b2] dark:border-[#27332b] text-[#5c574b] dark:text-[#a79e8b]'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <span className="text-xs font-semibold text-[#171712] dark:text-[#e8dfce] block">
                                    {locale === 'en' ? 'Motion Intensity' : 'Intensitas Gerak'}
                                </span>
                                <div className="flex flex-wrap gap-2">
                                    {MOTION_OPTIONS.map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setLocalTheme((th) => ({ ...th, motion_level: opt.value }))}
                                            className={`min-h-[44px] px-4 rounded-lg text-xs font-semibold border transition-colors ${
                                                localTheme.motion_level === opt.value
                                                    ? 'border-[#8a6a2f] dark:border-[#d6bc80] bg-[#f4ecda] dark:bg-[#2b3327]/60 text-[#7a5d29] dark:text-[#d6bc80]'
                                                    : 'border-[#d6c9b2] dark:border-[#27332b] text-[#5c574b] dark:text-[#a79e8b]'
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-3">
                                <span className="text-xs font-semibold text-[#171712] dark:text-[#e8dfce] block">
                                    3D & WebGL Bloom
                                </span>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <label className="flex items-center gap-3 p-3 rounded-lg border border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15]">
                                        <input
                                            type="checkbox"
                                            checked={localTheme.enable_3d}
                                            onChange={(e) => setLocalTheme((th) => ({ ...th, enable_3d: e.target.checked }))}
                                            className="h-4 w-4 rounded"
                                        />
                                        <span className="text-xs text-[#171712] dark:text-[#e8dfce]">
                                            {locale === 'en' ? 'Enable 3D (Desktop & Tablet)' : 'Aktifkan 3D (Desktop & Tablet)'}
                                        </span>
                                    </label>

                                    <label className="flex items-center gap-3 p-3 rounded-lg border border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15]">
                                        <input
                                            type="checkbox"
                                            checked={localTheme.enable_3d_mobile}
                                            onChange={(e) => setLocalTheme((th) => ({ ...th, enable_3d_mobile: e.target.checked }))}
                                            className="h-4 w-4 rounded"
                                        />
                                        <span className="text-xs text-[#171712] dark:text-[#e8dfce]">
                                            {locale === 'en' ? 'Enable 3D (Mobile Touch)' : 'Aktifkan 3D (Ponsel Sentuh)'}
                                        </span>
                                    </label>
                                </div>

                                <div className="space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-[#5c574b] dark:text-[#a79e8b]">Bloom Intensity</span>
                                        <span className="text-xs font-mono text-[#7a5d29] dark:text-[#d6bc80]">
                                            {localTheme.bloom_intensity.toFixed(2)}
                                        </span>
                                    </div>
                                    <input
                                        type="range"
                                        min="0"
                                        max="1.5"
                                        step="0.05"
                                        value={localTheme.bloom_intensity}
                                        onChange={(e) =>
                                            setLocalTheme((th) => ({ ...th, bloom_intensity: parseFloat(e.target.value) }))
                                        }
                                        className="w-full h-2 rounded-full appearance-none bg-[#eae1cf] dark:bg-[#18211b]"
                                        aria-label="Bloom intensity"
                                    />
                                </div>

                                <label className="flex items-center gap-3 p-3 rounded-lg border border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15]">
                                    <input
                                        type="checkbox"
                                        checked={localTheme.smooth_scroll}
                                        onChange={(e) => setLocalTheme((th) => ({ ...th, smooth_scroll: e.target.checked }))}
                                        className="h-4 w-4 rounded"
                                    />
                                    <span className="text-xs text-[#171712] dark:text-[#e8dfce]">
                                        {locale === 'en' ? 'Smooth Scroll (Lenis)' : 'Gulir Halus (Lenis)'}
                                    </span>
                                </label>
                            </div>
                        </div>
                    )}

                    {/* Content Tab */}
                    {activeTab === 'content' && (
                        <div role="tabpanel" className="space-y-5">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="text-sm font-bold text-[#171712] dark:text-white flex items-center gap-2">
                                    <Type className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                    <span>
                                        {locale === 'en'
                                            ? `Copywriting for "${selectedPage}"`
                                            : `Teks & Salinan "${selectedPage}"`}
                                    </span>
                                </h3>

                            </div>

                            {selectedPage === 'home' && (
                                <div className="p-4 rounded-xl border border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15] space-y-3">
                                    <span className="text-xs font-mono font-semibold text-[#171712] dark:text-white block">
                                        3D TechSphere Labels
                                    </span>
                                    <div className="flex flex-wrap gap-1.5">
                                        {techLabels.map((tag, idx) => (
                                            <span
                                                key={`${tag}-${idx}`}
                                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#eae1cf] dark:bg-[#18211b] text-xs font-mono text-[#171712] dark:text-[#e8dfce]"
                                            >
                                                <span>{tag}</span>
                                                <button
                                                    type="button"
                                                    aria-label={`Remove ${tag}`}
                                                    onClick={() =>
                                                        setLocalContent((prev) => ({
                                                            ...prev,
                                                            home: {
                                                                ...prev.home,
                                                                tech_labels: techLabels.filter((_, i) => i !== idx),
                                                            },
                                                        }))
                                                    }
                                                    className="text-[#5c574b] hover:text-[#991B1B]"
                                                >
                                                    <X className="h-3 w-3" aria-hidden="true" />
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                    <div className="flex gap-2">
                                        <input
                                            type="text"
                                            value={newTechTag}
                                            onChange={(e) => setNewTechTag(e.target.value)}
                                            placeholder="Add 3D Tech node..."
                                            className="flex-1 h-9 px-3 rounded-lg border border-[#d6c9b2] dark:border-[#27332b] bg-transparent text-xs text-[#171712] dark:text-white"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const clean = newTechTag.trim();
                                                if (!clean) return;
                                                setLocalContent((prev) => ({
                                                    ...prev,
                                                    home: {
                                                        ...prev.home,
                                                        tech_labels: [...techLabels, clean],
                                                    },
                                                }));
                                                setNewTechTag('');
                                            }}
                                            className="h-9 px-3 rounded-lg bg-[#8a6a2f] text-white text-xs font-semibold inline-flex items-center gap-1"
                                        >
                                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                            <span>Add</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-1 gap-3">
                                {contentFields.map(({ key, value }) => {
                                    return (
                                        <div key={key} className="space-y-1">
                                            <label
                                                htmlFor={`content-${selectedPage}-${key}`}
                                                className="text-xs font-mono font-semibold text-[#5c574b] dark:text-[#a79e8b] block"
                                            >
                                                {key}
                                            </label>
                                            {value.length > 80 ? (
                                                <textarea
                                                    id={`content-${selectedPage}-${key}`}
                                                    rows={3}
                                                    value={value}
                                                    onChange={(e) =>
                                                        handleContentChange(selectedPage, key, e.target.value)
                                                    }
                                                    className="block w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm p-3"
                                                />
                                            ) : (
                                                <input
                                                    id={`content-${selectedPage}-${key}`}
                                                    type="text"
                                                    value={value}
                                                    onChange={(e) =>
                                                        handleContentChange(selectedPage, key, e.target.value)
                                                    }
                                                    className="block w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm p-3 h-11"
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Right Live Layout & Responsive Preview Canvas */}
                <div className="xl:col-span-5 space-y-3 xl:sticky xl:top-6">
                    <div className="p-4 rounded-xl border border-[#d6c9b2] dark:border-[#27332b] bg-white dark:bg-[#111a15] space-y-4">
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#d6c9b2] dark:border-[#27332b]">
                            <span className="text-xs font-mono font-bold text-[#171712] dark:text-white">
                                {locale === 'en' ? 'Live Layout Blueprint' : 'Pratinjau Struktur & Gaya'}
                            </span>

                            <div className="inline-flex items-center gap-1 p-0.5 rounded-lg bg-[#eae1cf] dark:bg-[#18211b]">
                                {([
                                    { id: 'desktop', icon: Monitor, label: 'Desktop' },
                                    { id: 'tablet', icon: Tablet, label: 'Tablet' },
                                    { id: 'mobile', icon: Smartphone, label: 'Mobile' },
                                ] as const).map((dev) => {
                                    const Icon = dev.icon;
                                    return (
                                        <button
                                            key={dev.id}
                                            type="button"
                                            aria-label={`${dev.label} preview`}
                                            aria-pressed={previewDevice === dev.id}
                                            onClick={() => setPreviewDevice(dev.id)}
                                            className={`h-8 w-8 inline-flex items-center justify-center rounded-md ${
                                                previewDevice === dev.id
                                                    ? 'bg-[#8a6a2f] text-white'
                                                    : 'text-[#5c574b] dark:text-[#a79e8b]'
                                            }`}
                                        >
                                            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div
                            className={`mx-auto transition-all duration-300 border border-[#d6c9b2] dark:border-[#27332b] bg-[#f3ecdd] dark:bg-[#0c1410] p-4 space-y-3 ${previewWidthClass}`}
                            style={{ borderRadius: previewRadiusPx }}
                        >
                            {/* Mock Header */}
                            <div className="flex items-center justify-between pb-2 border-b border-[#d6c9b2] dark:border-[#27332b]">
                                <span className="text-[11px] font-bold text-[#171712] dark:text-white">
                                    {String(localContent.global?.brand_name ?? 'AYONDEV')}
                                </span>
                                <span
                                    className="px-2 py-0.5 text-[10px] font-mono text-white"
                                    style={{ backgroundColor: accentHex, borderRadius: previewRadiusPx }}
                                >
                                    Bloom {localTheme.bloom_intensity.toFixed(1)}
                                </span>
                            </div>

                            {selectedPage === 'global' ? (
                                <div className="space-y-1.5">
                                    {navItems.filter((n) => n.visible).map((item) => (
                                        <div
                                            key={item.id}
                                            className="px-2.5 py-1.5 bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] flex items-center justify-between text-[11px]"
                                            style={{ borderRadius: previewRadiusPx }}
                                        >
                                            <span className="font-semibold text-[#171712] dark:text-white">
                                                {item.label}
                                            </span>
                                            <span className="font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                                {item.href}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {activeSections.map((sec, idx) => (
                                        <div
                                            key={sec.id}
                                            className={`p-2.5 border transition-opacity ${
                                                sec.visible
                                                    ? 'bg-white dark:bg-[#111a15] border-[#d6c9b2] dark:border-[#27332b]'
                                                    : 'opacity-40 border-dashed border-[#6c675b]'
                                            }`}
                                            style={{ borderRadius: previewRadiusPx }}
                                        >
                                            <div className="flex items-center justify-between gap-2 text-[11px]">
                                                <span className="font-semibold text-[#171712] dark:text-white truncate">
                                                    {idx + 1}. {sec.label}
                                                </span>
                                                <span
                                                    className="px-1.5 py-0.5 text-[10px] font-mono text-white shrink-0"
                                                    style={{ backgroundColor: accentHex, borderRadius: '4px' }}
                                                >
                                                    {sec.columns}c
                                                </span>
                                            </div>
                                            <p className="text-[10px] font-mono text-[#5c574b] dark:text-[#a79e8b] mt-1">
                                                {sec.layout}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
