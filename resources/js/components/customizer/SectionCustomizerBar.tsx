import React from 'react';
import { ChevronUp, ChevronDown, Eye, EyeOff, Columns3 } from 'lucide-react';
import { useCustomization } from './CustomizationProvider';
import type { SectionConfig } from '@/types';
import { useI18n } from '@/lib/i18n';

interface SectionCustomizerBarProps {
    pageKey: string;
    section: SectionConfig;
    index: number;
    total: number;
    layoutOptions?: { value: string; label: string }[];
    columnOptions?: number[];
}

/**
 * Contextual toolbar rendered above each page section exclusively during
 * Live Edit Mode so admins can reorder, change layout variants, adjust grid
 * columns, or toggle visibility right on the live website.
 */
export function SectionCustomizerBar({
    pageKey,
    section,
    index,
    total,
    layoutOptions = [],
    columnOptions = [1, 2, 3],
}: SectionCustomizerBarProps) {
    const {
        isEditMode,
        moveDraftSection,
        toggleDraftSectionVisibility,
        updateDraftSectionConfig,
    } = useCustomization();
    const { locale } = useI18n();

    if (!isEditMode) {
        return null;
    }

    return (
        <div className="mb-4 px-3 py-2 rounded-xl border-2 border-dashed border-[var(--accent)] bg-[var(--accent-surface)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-mono font-semibold text-[#171712] dark:text-white">
                <span className="px-2 py-0.5 rounded bg-[var(--accent)] text-[var(--accent-ink)]">
                    #{index + 1}
                </span>
                <span>{section.label}</span>
                {!section.visible && (
                    <span className="px-2 py-0.5 rounded bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA]">
                        {locale === 'en' ? 'Hidden' : 'Disembunyikan'}
                    </span>
                )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
                {layoutOptions.length > 0 && (
                    <select
                        value={section.layout}
                        aria-label={`Layout ${section.label}`}
                        onChange={(e) =>
                            updateDraftSectionConfig(pageKey, section.id, { layout: e.target.value })
                        }
                        className="h-9 px-2.5 rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-xs font-medium text-[#171712] dark:text-white"
                    >
                        {layoutOptions.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                )}

                {columnOptions.length > 1 && (
                    <div className="inline-flex items-center gap-1 rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] px-2 h-9">
                        <Columns3 className="h-3.5 w-3.5 text-[#5c574b] dark:text-[#a79e8b]" aria-hidden="true" />
                        <select
                            value={section.columns}
                            aria-label={`Columns ${section.label}`}
                            onChange={(e) =>
                                updateDraftSectionConfig(pageKey, section.id, {
                                    columns: Number(e.target.value),
                                })
                            }
                            className="bg-transparent text-xs font-mono text-[#171712] dark:text-white focus:outline-none"
                        >
                            {columnOptions.map((col) => (
                                <option key={col} value={col}>
                                    {col} col
                                </option>
                            ))}
                        </select>
                    </div>
                )}

                <button
                    type="button"
                    onClick={() => moveDraftSection(pageKey, section.id, 'up')}
                    disabled={index === 0}
                    aria-label={locale === 'en' ? 'Move section up' : 'Geser bagian ke atas'}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] text-[#171712] dark:text-white disabled:opacity-40"
                >
                    <ChevronUp className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={() => moveDraftSection(pageKey, section.id, 'down')}
                    disabled={index === total - 1}
                    aria-label={locale === 'en' ? 'Move section down' : 'Geser bagian ke bawah'}
                    className="h-9 w-9 inline-flex items-center justify-center rounded-lg bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] text-[#171712] dark:text-white disabled:opacity-40"
                >
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                    type="button"
                    onClick={() => toggleDraftSectionVisibility(pageKey, section.id)}
                    aria-label={
                        section.visible
                            ? (locale === 'en' ? 'Hide section' : 'Sembunyikan bagian')
                            : (locale === 'en' ? 'Show section' : 'Tampilkan bagian')
                    }
                    className="h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] text-xs font-medium text-[#171712] dark:text-white"
                >
                    {section.visible ? (
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                </button>
            </div>
        </div>
    );
}
