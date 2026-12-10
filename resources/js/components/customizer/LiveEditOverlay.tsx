import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import {
    SlidersHorizontal,
    Save,
    RotateCcw,
    X,
    Sparkles,
    Palette,
    ExternalLink,
    Check,
} from 'lucide-react';
import { useCustomization } from './CustomizationProvider';
import { useI18n } from '@/lib/i18n';
import type { AccentPreset, BorderRadiusPreset, MotionLevel } from '@/types';

const ACCENT_PRESETS: { value: AccentPreset; label: string; color: string }[] = [
    { value: 'cobalt', label: 'Antique Gold', color: '#8a6a2f' },
    { value: 'emerald', label: 'Emerald', color: '#047857' },
    { value: 'amber', label: 'Amber', color: '#B45309' },
    { value: 'teal', label: 'Teal', color: '#0F766E' },
];

const RADIUS_PRESETS: { value: BorderRadiusPreset; label: string }[] = [
    { value: 'sharp', label: 'Sharp' },
    { value: 'studio', label: 'Studio' },
    { value: 'soft', label: 'Soft' },
];

const MOTION_PRESETS: { value: MotionLevel; label: string }[] = [
    { value: 'subtle', label: 'Subtle' },
    { value: 'standard', label: 'Standard' },
    { value: 'cinematic', label: 'Cinematic' },
];

/**
 * Floating Live Edit control bar shown strictly to authorized admins (`canCustomize`).
 * Allows direct on-page copy editing, layout reordering, and instant 3D/theme controls.
 */
export function LiveEditOverlay() {
    const {
        canCustomize,
        isEditMode,
        setEditMode,
        globalTheme,
        updateDraftTheme,
        hasUnsavedChanges,
        isSaving,
        saveDrafts,
        discardDrafts,
    } = useCustomization();
    const { locale } = useI18n();
    const [showQuickTheme, setShowQuickTheme] = useState(false);

    if (!canCustomize) {
        return null;
    }

    if (!isEditMode) {
        return (
            <div className="fixed bottom-20 right-4 sm:right-6 z-40">
                <button
                    type="button"
                    onClick={() => setEditMode(true)}
                    className="min-h-[44px] px-4 rounded-full bg-[#171712] dark:bg-white text-white dark:text-[#171712] text-xs font-semibold shadow-lg border border-white/15 dark:border-[#d6c9b2] inline-flex items-center gap-2 hover:scale-105 transition-transform"
                >
                    <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                    <span>{locale === 'en' ? 'Live Customizer' : 'Edit Langsung'}</span>
                </button>
            </div>
        );
    }

    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 w-[min(94vw,680px)] space-y-2">
            {showQuickTheme && (
                <div className="p-4 rounded-2xl bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] shadow-2xl space-y-4">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider font-mono text-[#171712] dark:text-white flex items-center gap-2">
                            <Palette className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
                            <span>{locale === 'en' ? 'Quick 3D & Theme Controls' : 'Kontrol Cepat 3D & Tema'}</span>
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowQuickTheme(false)}
                            aria-label="Close panel"
                            className="h-8 w-8 rounded-lg inline-flex items-center justify-center text-[#5c574b] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:bg-[#18211b]"
                        >
                            <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                        <div className="space-y-1.5">
                            <span className="font-semibold text-[#5c574b] dark:text-[#a79e8b] block">
                                {locale === 'en' ? 'Accent' : 'Aksen'}
                            </span>
                            <div className="flex flex-wrap gap-1.5">
                                {ACCENT_PRESETS.map((preset) => (
                                    <button
                                        key={preset.value}
                                        type="button"
                                        onClick={() => updateDraftTheme({ accent_preset: preset.value })}
                                        aria-label={preset.label}
                                        className={`h-8 w-8 rounded-full inline-flex items-center justify-center border-2 ${
                                            globalTheme.accent_preset === preset.value
                                                ? 'border-[#171712] dark:border-white scale-110'
                                                : 'border-transparent'
                                        }`}
                                        style={{ backgroundColor: preset.color }}
                                    >
                                        {globalTheme.accent_preset === preset.value && (
                                            <Check className="h-3.5 w-3.5 text-white" aria-hidden="true" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <span className="font-semibold text-[#5c574b] dark:text-[#a79e8b] block">
                                {locale === 'en' ? 'Radius' : 'Sudut'}
                            </span>
                            <div className="flex gap-1">
                                {RADIUS_PRESETS.map((r) => (
                                    <button
                                        key={r.value}
                                        type="button"
                                        onClick={() => updateDraftTheme({ border_radius: r.value })}
                                        className={`px-2 py-1.5 rounded-md font-medium ${
                                            globalTheme.border_radius === r.value
                                                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                                : 'bg-[#eae1cf] dark:bg-[#18211b] text-[#5c574b] dark:text-[#a79e8b]'
                                        }`}
                                    >
                                        {r.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-1.5">
                            <span className="font-semibold text-[#5c574b] dark:text-[#a79e8b] block">
                                {locale === 'en' ? 'Motion' : 'Gerak'}
                            </span>
                            <div className="flex gap-1">
                                {MOTION_PRESETS.map((m) => (
                                    <button
                                        key={m.value}
                                        type="button"
                                        onClick={() => updateDraftTheme({ motion_level: m.value })}
                                        className={`px-2 py-1.5 rounded-md font-medium ${
                                            globalTheme.motion_level === m.value
                                                ? 'bg-[var(--accent)] text-[var(--accent-ink)]'
                                                : 'bg-[#eae1cf] dark:bg-[#18211b] text-[#5c574b] dark:text-[#a79e8b]'
                                        }`}
                                    >
                                        {m.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center pt-2 border-t border-[#d6c9b2] dark:border-[#27332b] text-xs">
                        <label className="flex items-center gap-2 text-[#171712] dark:text-[#e8dfce]">
                            <input
                                type="checkbox"
                                checked={globalTheme.enable_3d}
                                onChange={(e) => updateDraftTheme({ enable_3d: e.target.checked })}
                            />
                            <span>{locale === 'en' ? '3D Desktop' : '3D Desktop'}</span>
                        </label>
                        <label className="flex items-center gap-2 text-[#171712] dark:text-[#e8dfce]">
                            <input
                                type="checkbox"
                                checked={globalTheme.enable_3d_mobile}
                                onChange={(e) => updateDraftTheme({ enable_3d_mobile: e.target.checked })}
                            />
                            <span>{locale === 'en' ? '3D Mobile' : '3D Mobile'}</span>
                        </label>
                        <div className="flex items-center gap-2">
                            <span className="font-mono text-[#5c574b] dark:text-[#a79e8b] shrink-0">
                                Bloom {globalTheme.bloom_intensity.toFixed(2)}
                            </span>
                            <input
                                type="range"
                                min="0"
                                max="1.5"
                                step="0.05"
                                value={globalTheme.bloom_intensity}
                                onChange={(e) =>
                                    updateDraftTheme({ bloom_intensity: parseFloat(e.target.value) })
                                }
                                className="w-full"
                                aria-label="Bloom intensity"
                            />
                        </div>
                    </div>
                </div>
            )}

            <div className="p-2.5 rounded-2xl bg-[#171712] dark:bg-[#18211b] text-white border border-white/15 shadow-2xl flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 pl-2 text-xs">
                    <Sparkles className="h-4 w-4 text-[#d6bc80]" aria-hidden="true" />
                    <span className="font-semibold">
                        {locale === 'en' ? 'Live Edit Mode' : 'Mode Edit Langsung'}
                    </span>
                    {hasUnsavedChanges && (
                        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-mono">
                            {locale === 'en' ? 'Draft' : 'Draf'}
                        </span>
                    )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                    <button
                        type="button"
                        onClick={() => setShowQuickTheme((v) => !v)}
                        className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium inline-flex items-center gap-1.5"
                    >
                        <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{locale === 'en' ? '3D & Theme' : '3D & Tema'}</span>
                    </button>

                    <Link
                        href="/admin/customizer"
                        className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium inline-flex items-center gap-1.5"
                    >
                        <span>Studio</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </Link>

                    <button
                        type="button"
                        onClick={discardDrafts}
                        disabled={isSaving}
                        className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium inline-flex items-center gap-1.5"
                    >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{locale === 'en' ? 'Exit' : 'Batal'}</span>
                    </button>

                    <button
                        type="button"
                        onClick={saveDrafts}
                        disabled={!hasUnsavedChanges || isSaving}
                        className="min-h-[40px] px-4 rounded-xl bg-[#a8853f] hover:bg-[#c0a05e] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                        <Save className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                            {isSaving
                                ? (locale === 'en' ? 'Saving...' : 'Menyimpan...')
                                : (locale === 'en' ? 'Save' : 'Simpan')}
                        </span>
                    </button>
                </div>
            </div>
        </div>
    );
}
