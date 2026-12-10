import React, { useState, useRef, useEffect } from 'react';
import { Pencil, Check } from 'lucide-react';
import { useCustomization } from './CustomizationProvider';
import { useI18n } from '@/lib/i18n';

interface EditableTextProps {
    pageKey: string;
    field: string;
    value: string;
    multiline?: boolean;
    as?: 'span' | 'p' | 'h1' | 'h2' | 'h3';
    className?: string;
}

/**
 * Renders text normally for visitors, and enables inline click-to-edit popovers
 * for CMS administrators when Live Edit Mode is toggled active.
 */
export function EditableText({
    pageKey,
    field,
    value,
    multiline = false,
    as: Tag = 'span',
    className = '',
}: EditableTextProps) {
    const { isEditMode, updateDraftContent } = useCustomization();
    const { locale } = useI18n();
    const [isEditing, setIsEditing] = useState(false);
    const [localValue, setLocalValue] = useState(value);
    const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

    useEffect(() => {
        setLocalValue(value);
    }, [value]);

    useEffect(() => {
        if (isEditing) {
            inputRef.current?.focus();
            inputRef.current?.select();
        }
    }, [isEditing]);

    if (!isEditMode) {
        return <Tag className={className}>{value}</Tag>;
    }

    const commitEdit = () => {
        updateDraftContent(pageKey, field, localValue, locale);
        setIsEditing(false);
    };

    if (isEditing) {
        return (
            <span
                className="inline-flex items-center gap-1.5 w-full max-w-full"
                onClick={(e) => e.stopPropagation()}
            >
                {multiline ? (
                    <textarea
                        ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                        rows={3}
                        value={localValue}
                        onChange={(e) => setLocalValue(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Escape') {
                                setLocalValue(value);
                                setIsEditing(false);
                            }
                        }}
                        className="w-full min-w-[220px] rounded-md border-2 border-[var(--accent)] bg-white dark:bg-[#111a15] text-[#171712] dark:text-white text-sm p-2 font-normal"
                    />
                ) : (
                    <input
                        ref={inputRef as React.RefObject<HTMLInputElement>}
                        type="text"
                        value={localValue}
                        onChange={(e) => setLocalValue(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                commitEdit();
                            } else if (e.key === 'Escape') {
                                setLocalValue(value);
                                setIsEditing(false);
                            }
                        }}
                        className="w-full min-w-[160px] rounded-md border-2 border-[var(--accent)] bg-white dark:bg-[#111a15] text-[#171712] dark:text-white text-sm px-2.5 py-1 font-normal"
                    />
                )}
                <button
                    type="button"
                    onClick={commitEdit}
                    aria-label="Apply edit"
                    className="h-9 w-9 shrink-0 rounded-md bg-[var(--accent)] text-[var(--accent-ink)] inline-flex items-center justify-center"
                >
                    <Check className="h-4 w-4" aria-hidden="true" />
                </button>
            </span>
        );
    }

    return (
        <Tag className={`${className} group/editable relative inline`}>
            <span>{value}</span>
            <button
                type="button"
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsEditing(true);
                }}
                aria-label={`Edit ${field}`}
                className="ml-1.5 inline-flex items-center justify-center h-6 w-6 rounded border border-dashed border-[var(--accent)] bg-[var(--accent-surface)] text-[var(--accent)] dark:text-[var(--accent-muted)] align-middle hover:bg-[var(--accent)] hover:text-white transition-colors"
            >
                <Pencil className="h-3 w-3" aria-hidden="true" />
            </button>
        </Tag>
    );
}
