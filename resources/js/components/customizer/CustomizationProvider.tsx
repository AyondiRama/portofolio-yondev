import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { router, usePage } from '@inertiajs/react';
import type {
    PageProps,
    SiteCustomizations,
    PageCustomization,
    ThemeConfig,
    SectionConfig,
    AccentPreset,
    BorderRadiusPreset,
} from '@/types';
import { resolveCustomText } from '@/lib/customizations';
import { useI18n } from '@/lib/i18n';

interface CustomizationContextValue {
    customizations: SiteCustomizations;
    serverCustomizations: SiteCustomizations;
    globalTheme: ThemeConfig;
    canCustomize: boolean;
    isEditMode: boolean;
    setEditMode: (enabled: boolean) => void;
    hasUnsavedChanges: boolean;
    isSaving: boolean;
    saveDrafts: () => void;
    discardDrafts: () => void;
    updateDraftTheme: (patch: Partial<ThemeConfig>) => void;
    updateDraftContent: (pageKey: string, field: string, value: string, locale?: 'id' | 'en') => void;
    moveDraftSection: (pageKey: string, sectionId: string, direction: 'up' | 'down') => void;
    toggleDraftSectionVisibility: (pageKey: string, sectionId: string) => void;
    updateDraftSectionConfig: (
        pageKey: string,
        sectionId: string,
        patch: Partial<Pick<SectionConfig, 'layout' | 'columns' | 'visible'>>,
    ) => void;
    getPageSections: (pageKey: string) => SectionConfig[];
    getPageContent: (pageKey: string) => Record<string, unknown>;
    getDefaultPageContent: (pageKey: string) => Record<string, unknown>;
    getPageTheme: (pageKey: string) => ThemeConfig;
    getSection: (pageKey: string, sectionId: string) => SectionConfig | undefined;
    getSectionLayout: (pageKey: string, sectionId: string) => string | undefined;
    getSectionColumns: (pageKey: string, sectionId: string) => number | undefined;
    isSectionVisible: (pageKey: string, sectionId: string) => boolean;
}

const DEFAULT_THEME: ThemeConfig = {
    accent_preset: 'cobalt',
    enable_3d: true,
    enable_3d_mobile: true,
    bloom_intensity: 0.85,
    motion_level: 'cinematic',
    smooth_scroll: true,
    border_radius: 'studio',
};

const DEFAULT_PAGE: PageCustomization = {
    is_customized: false,
    sections: [],
    content: {},
    theme_config: {},
};

const noop = () => {};

const CustomizationContext = createContext<CustomizationContextValue>({
    customizations: {},
    serverCustomizations: {},
    globalTheme: DEFAULT_THEME,
    canCustomize: false,
    isEditMode: false,
    setEditMode: noop,
    hasUnsavedChanges: false,
    isSaving: false,
    saveDrafts: noop,
    discardDrafts: noop,
    updateDraftTheme: noop,
    updateDraftContent: noop,
    moveDraftSection: noop,
    toggleDraftSectionVisibility: noop,
    updateDraftSectionConfig: noop,
    getPageSections: () => [],
    getPageContent: () => ({}),
    getDefaultPageContent: () => ({}),
    getPageTheme: () => DEFAULT_THEME,
    getSection: () => undefined,
    getSectionLayout: () => undefined,
    getSectionColumns: () => undefined,
    isSectionVisible: () => true,
});

function resolveTheme(global: Partial<ThemeConfig>, page?: Partial<ThemeConfig>): ThemeConfig {
    return {
        ...DEFAULT_THEME,
        ...global,
        ...(page && Object.keys(page).length > 0 ? page : {}),
    };
}

interface CustomizationProviderProps {
    children: React.ReactNode;
}

export function CustomizationProvider({ children }: CustomizationProviderProps) {
    const { customizations: rawCustomizations, canCustomize } = usePage<PageProps>().props;
    const serverCustomizations = rawCustomizations ?? {};
    const [isEditMode, setIsEditMode] = useState(false);
    const [draftPages, setDraftPages] = useState<SiteCustomizations | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (!isSaving && !isEditMode) {
            setDraftPages(null);
        }
    }, [rawCustomizations, isSaving, isEditMode]);

    const activeCustomizations = draftPages ?? serverCustomizations;
    const hasUnsavedChanges = draftPages !== null;

    const cloneForDraft = useCallback(
        (current: SiteCustomizations | null): SiteCustomizations => {
            const source = current ?? serverCustomizations;
            return JSON.parse(JSON.stringify(source)) as SiteCustomizations;
        },
        [serverCustomizations],
    );

    const setEditMode = useCallback(
        (enabled: boolean) => {
            if (!canCustomize) return;
            setIsEditMode(enabled);
            if (!enabled) {
                setDraftPages(null);
            }
        },
        [canCustomize],
    );

    const updateDraftTheme = useCallback(
        (patch: Partial<ThemeConfig>) => {
            setDraftPages((prev) => {
                const next = cloneForDraft(prev);
                const globalPage = next.global ?? { ...DEFAULT_PAGE };
                next.global = {
                    ...globalPage,
                    theme_config: {
                        ...(globalPage.theme_config ?? {}),
                        ...patch,
                    },
                };
                return next;
            });
        },
        [cloneForDraft],
    );

    const updateDraftContent = useCallback(
        (pageKey: string, field: string, value: string, locale: 'id' | 'en' = 'id') => {
            setDraftPages((prev) => {
                const next = cloneForDraft(prev);
                const page = next[pageKey] ?? { ...DEFAULT_PAGE };
                const content = { ...(page.content ?? {}) };

                if (locale === 'en') {
                    const enMap = {
                        ...((content.en as Record<string, unknown>) ?? {}),
                        [field]: value,
                    };
                    content.en = enMap;
                } else {
                    content[field] = value;
                }

                next[pageKey] = { ...page, content };
                return next;
            });
        },
        [cloneForDraft],
    );

    const moveDraftSection = useCallback(
        (pageKey: string, sectionId: string, direction: 'up' | 'down') => {
            setDraftPages((prev) => {
                const next = cloneForDraft(prev);
                const page = next[pageKey];
                if (!page || !Array.isArray(page.sections)) return next;

                const idx = page.sections.findIndex((s) => s.id === sectionId);
                if (idx === -1) return next;
                const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
                if (targetIdx < 0 || targetIdx >= page.sections.length) return next;

                const sections = [...page.sections];
                const [moved] = sections.splice(idx, 1);
                sections.splice(targetIdx, 0, moved);
                next[pageKey] = { ...page, sections };
                return next;
            });
        },
        [cloneForDraft],
    );

    const toggleDraftSectionVisibility = useCallback(
        (pageKey: string, sectionId: string) => {
            setDraftPages((prev) => {
                const next = cloneForDraft(prev);
                const page = next[pageKey];
                if (!page || !Array.isArray(page.sections)) return next;

                next[pageKey] = {
                    ...page,
                    sections: page.sections.map((s) =>
                        s.id === sectionId ? { ...s, visible: !s.visible } : s,
                    ),
                };
                return next;
            });
        },
        [cloneForDraft],
    );

    const updateDraftSectionConfig = useCallback(
        (
            pageKey: string,
            sectionId: string,
            patch: Partial<Pick<SectionConfig, 'layout' | 'columns' | 'visible'>>,
        ) => {
            setDraftPages((prev) => {
                const next = cloneForDraft(prev);
                const page = next[pageKey];
                if (!page || !Array.isArray(page.sections)) return next;

                next[pageKey] = {
                    ...page,
                    sections: page.sections.map((s) =>
                        s.id === sectionId ? { ...s, ...patch } : s,
                    ),
                };
                return next;
            });
        },
        [cloneForDraft],
    );

    const discardDrafts = useCallback(() => {
        setDraftPages(null);
        setIsEditMode(false);
    }, []);

    const saveDrafts = useCallback(() => {
        if (!draftPages || isSaving) return;

        const payloadPages: Record<string, Record<string, unknown>> = {};
        for (const [key, page] of Object.entries(draftPages)) {
            if (key === 'global') {
                payloadPages.global = {
                    theme_config: page.theme_config ?? {},
                    content: page.content ?? {},
                };
            } else {
                payloadPages[key] = {
                    sections: page.sections ?? [],
                    content: page.content ?? {},
                };
            }
        }

        setIsSaving(true);
        router.post(
            '/admin/customizer',
            { pages: payloadPages } as unknown as Record<string, never>,
            {
                preserveScroll: true,
                onSuccess: () => {
                    setDraftPages(null);
                    setIsEditMode(false);
                },
                onFinish: () => {
                    setIsSaving(false);
                },
            },
        );
    }, [draftPages, isSaving]);

    const globalPage = activeCustomizations.global ?? DEFAULT_PAGE;
    const globalTheme = resolveTheme(globalPage.theme_config ?? {});

    useEffect(() => {
        const root = document.documentElement;
        root.setAttribute('data-accent', globalTheme.accent_preset);
        root.setAttribute('data-radius', globalTheme.border_radius);
        return () => {
            root.removeAttribute('data-accent');
            root.removeAttribute('data-radius');
        };
    }, [globalTheme.accent_preset, globalTheme.border_radius]);

    const value = useMemo<CustomizationContextValue>(() => {
        const getPage = (key: string): PageCustomization => activeCustomizations[key] ?? DEFAULT_PAGE;
        const getServerPage = (key: string): PageCustomization => serverCustomizations[key] ?? DEFAULT_PAGE;

        return {
            customizations: activeCustomizations,
            serverCustomizations,
            globalTheme,
            canCustomize: Boolean(canCustomize),
            isEditMode,
            setEditMode,
            hasUnsavedChanges,
            isSaving,
            saveDrafts,
            discardDrafts,
            updateDraftTheme,
            updateDraftContent,
            moveDraftSection,
            toggleDraftSectionVisibility,
            updateDraftSectionConfig,
            getPageSections: (pageKey) => getPage(pageKey).sections,
            getPageContent: (pageKey) => getPage(pageKey).content,
            getDefaultPageContent: (pageKey) => getServerPage(pageKey).content,
            getPageTheme: (pageKey) =>
                resolveTheme(globalPage.theme_config ?? {}, getPage(pageKey).theme_config ?? {}),
            getSection: (pageKey, sectionId) =>
                getPage(pageKey).sections.find((s) => s.id === sectionId),
            getSectionLayout: (pageKey, sectionId) =>
                getPage(pageKey).sections.find((s) => s.id === sectionId)?.layout,
            getSectionColumns: (pageKey, sectionId) =>
                getPage(pageKey).sections.find((s) => s.id === sectionId)?.columns,
            isSectionVisible: (pageKey, sectionId) => {
                const section = getPage(pageKey).sections.find((s) => s.id === sectionId);
                return section?.visible ?? true;
            },
        };
    }, [
        activeCustomizations,
        serverCustomizations,
        globalTheme,
        canCustomize,
        isEditMode,
        setEditMode,
        hasUnsavedChanges,
        isSaving,
        saveDrafts,
        discardDrafts,
        updateDraftTheme,
        updateDraftContent,
        moveDraftSection,
        toggleDraftSectionVisibility,
        updateDraftSectionConfig,
        globalPage.theme_config,
    ]);

    return (
        <CustomizationContext.Provider value={value}>
            {children}
        </CustomizationContext.Provider>
    );
}

export function useCustomization(): CustomizationContextValue {
    return useContext(CustomizationContext);
}

export function usePageCustomization(pageKey: string) {
    const ctx = useCustomization();
    const { locale } = useI18n();
    const content = ctx.getPageContent(pageKey);
    const defaultContent = ctx.getDefaultPageContent(pageKey);

    return useMemo(
        () => ({
            sections: ctx.getPageSections(pageKey),
            content,
            theme: ctx.getPageTheme(pageKey),
            canCustomize: ctx.canCustomize,
            isEditMode: ctx.isEditMode,
            getSection: (sectionId: string) => ctx.getSection(pageKey, sectionId),
            getSectionLayout: (sectionId: string) => ctx.getSectionLayout(pageKey, sectionId),
            getSectionColumns: (sectionId: string) => ctx.getSectionColumns(pageKey, sectionId),
            isSectionVisible: (sectionId: string) => ctx.isSectionVisible(pageKey, sectionId),
            text: (field: string, fallback = '') =>
                resolveCustomText(content, defaultContent, field, locale, fallback),
        }),
        [ctx, pageKey, content, defaultContent, locale],
    );
}

export function useGlobalTheme(): ThemeConfig {
    return useCustomization().globalTheme;
}

export { DEFAULT_THEME };
export type { AccentPreset, BorderRadiusPreset };
