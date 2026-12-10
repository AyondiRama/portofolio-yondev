import React, { useRef, useState } from 'react';
import { Head, useForm } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { UserProfile, SocialLink } from '@/types';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { FileUpload } from '@/components/ui/FileUpload';
import { Save, UserCircle, Upload, FileText, X } from 'lucide-react';
import { useI18n } from '@/lib/i18n';

interface ProfileProps {
    profile?: UserProfile;
    socialLinks?: SocialLink[];
}

function resolveStorageUrl(path?: string | null): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('/')) {
        return path;
    }
    return `/storage/${path}`;
}

export default function ProfileManagement({ profile }: ProfileProps) {
    const { t } = useI18n();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [resumeError, setResumeError] = useState<string | null>(null);

    const { data, setData, post, processing, errors, recentlySuccessful } = useForm({
        headline: profile?.headline || 'Senior Software Architect & Full-Stack Engineer',
        bio_short: profile?.bio_short || '',
        bio_full: profile?.bio_full || '',
        location: profile?.location || 'Indonesia',
        contact_email: profile?.contact_email || 'contact@ayondev.com',
        years_of_experience: profile?.years_of_experience ?? 6,
        is_available_for_hire: profile?.is_available_for_hire ?? true,
        resume: null as File | null,
        avatar: null as File | null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/admin/profile', {
            forceFormData: true,
        });
    };

    const existingResumeHref = profile?.resume_path
        ? profile.resume_path.startsWith('/')
            ? profile.resume_path
            : `/storage/${profile.resume_path}`
        : null;

    return (
        <AdminLayout
            title={t('admin.profile.title')}
            description={t('admin.profile.description')}
            actions={
                <Button
                    size="sm"
                    onClick={handleSubmit}
                    isLoading={processing}
                    disabled={processing}
                    leftIcon={<Save className="h-4 w-4" />}
                >
                    {t('actions.saveChanges')}
                </Button>
            }
        >
            <Head title={t('admin.profile.headTitle')} />

            <div className="space-y-6 max-w-4xl">
                {recentlySuccessful && (
                    <Alert variant="success" title={t('admin.profile.updatedTitle')}>
                        {t('admin.profile.updatedBody')}
                    </Alert>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <Card className="space-y-4">
                        <h2 className="text-base font-bold text-[#171712] dark:text-white flex items-center gap-2">
                            <UserCircle className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                            <span>{t('admin.profile.sectionMain')}</span>
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input
                                label={t('admin.profile.headline')}
                                value={data.headline}
                                onChange={(e) => setData('headline', e.target.value)}
                                error={errors.headline}
                                required
                            />
                            <Input
                                label={t('admin.profile.location')}
                                value={data.location}
                                onChange={(e) => setData('location', e.target.value)}
                                error={errors.location}
                            />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Input
                                label={t('admin.profile.contactEmail')}
                                type="email"
                                value={data.contact_email}
                                onChange={(e) => setData('contact_email', e.target.value)}
                                error={errors.contact_email}
                            />
                            <Input
                                label={t('admin.profile.yearsOfExperience')}
                                type="number"
                                min={0}
                                max={70}
                                value={data.years_of_experience}
                                onChange={(e) => setData('years_of_experience', Number(e.target.value))}
                                error={errors.years_of_experience}
                                required
                            />
                        </div>

                        <label className="min-h-[48px] flex items-center justify-between gap-4 p-3.5 rounded-xl bg-[#eae1cf]/60 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b]">
                            <div>
                                <span className="text-xs font-semibold text-[#171712] dark:text-white block">
                                    {t('admin.profile.availabilityLabel')}
                                </span>
                                <span className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                    {t('admin.profile.availabilityHelp')}
                                </span>
                            </div>
                            <input
                                type="checkbox"
                                checked={data.is_available_for_hire}
                                onChange={(e) => setData('is_available_for_hire', e.target.checked)}
                                className="h-5 w-5 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f]"
                            />
                        </label>
                    </Card>

                    <Card className="space-y-4">
                        <h2 className="text-base font-bold text-[#171712] dark:text-white">
                            {t('admin.profile.sectionAvatar')}
                        </h2>
                        <FileUpload
                            id="profile-avatar"
                            label={t('admin.profile.avatarLabel')}
                            accept="image/*"
                            currentUrl={resolveStorageUrl(profile?.avatar_path)}
                            currentLabel={profile?.headline || t('admin.profile.avatarCurrent')}
                            helpText={t('admin.uploads.imageHelp')}
                            error={errors.avatar}
                            onFileSelected={(file) => setData('avatar', file)}
                        />
                    </Card>

                    <Card className="space-y-4">
                        <h2 className="text-base font-bold text-[#171712] dark:text-white">
                            {t('admin.profile.sectionBio')}
                        </h2>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="bio_short"
                                className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                            >
                                {t('admin.profile.bioShort')}
                            </label>
                            <textarea
                                id="bio_short"
                                rows={3}
                                value={data.bio_short || ''}
                                onChange={(e) => setData('bio_short', e.target.value)}
                                className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm p-3 focus:border-[#8a6a2f] dark:focus:border-[#d6bc80]"
                            />
                            {errors.bio_short && (
                                <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                    {errors.bio_short}
                                </p>
                            )}
                        </div>

                        <div className="space-y-1.5">
                            <label
                                htmlFor="bio_full"
                                className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                            >
                                {t('admin.profile.bioFull')}
                            </label>
                            <textarea
                                id="bio_full"
                                rows={5}
                                value={data.bio_full || ''}
                                onChange={(e) => setData('bio_full', e.target.value)}
                                className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm p-3 focus:border-[#8a6a2f] dark:focus:border-[#d6bc80]"
                            />
                            {errors.bio_full && (
                                <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                    {errors.bio_full}
                                </p>
                            )}
                        </div>
                    </Card>

                    <Card className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-base font-bold text-[#171712] dark:text-white">
                                {t('admin.profile.sectionResume')}
                            </h2>
                            {existingResumeHref && (
                                <a
                                    href={existingResumeHref}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-xs font-mono font-semibold text-[#7a5d29] dark:text-[#d6bc80] hover:underline"
                                >
                                    {t('admin.profile.viewCurrentResume')}
                                </a>
                            )}
                        </div>

                        <div className="p-6 border-2 border-dashed border-[#d6c9b2] dark:border-[#27332b] rounded-xl text-center space-y-3 bg-[#eae1cf]/30 dark:bg-[#18211b]/40">
                            <Upload className="h-7 w-7 text-[#7a5d29] dark:text-[#d6bc80] mx-auto" aria-hidden="true" />
                            <div>
                                <label htmlFor="resume-upload" className="text-xs font-semibold text-[#171712] dark:text-white block">
                                    {t('admin.profile.resumeLabel')}
                                </label>
                                <input
                                    ref={fileInputRef}
                                    id="resume-upload"
                                    type="file"
                                    accept=".pdf,application/pdf"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0] || null;
                                        if (file && file.size > 1024 * 1024) {
                                            setResumeError(t('admin.uploads.fileTooLarge'));
                                            setData('resume', null);
                                            if (fileInputRef.current) fileInputRef.current.value = '';
                                            return;
                                        }
                                        setResumeError(null);
                                        setData('resume', file);
                                    }}
                                    className="mt-3 text-xs text-[#5c574b] dark:text-[#a79e8b] file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-[#d6c9b2] dark:file:border-[#27332b] file:bg-white dark:file:bg-[#111a15] file:text-[#171712] dark:file:text-[#f3ecdd] file:font-semibold"
                                />
                            </div>

                            {data.resume && (
                                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white dark:bg-[#111a15] border border-[#d6c9b2] dark:border-[#27332b] text-xs">
                                    <FileText className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                    <span className="font-mono">{data.resume.name}</span>
                                    <button
                                        type="button"
                                        aria-label={t('admin.profile.cancelResumeSelection')}
                                        onClick={() => {
                                            setResumeError(null);
                                            setData('resume', null);
                                            if (fileInputRef.current) fileInputRef.current.value = '';
                                        }}
                                        className="p-1 text-[#5c574b] hover:text-[#991B1B] dark:text-[#a79e8b] dark:hover:text-[#FDA4AF]"
                                    >
                                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                </div>
                            )}
                            {(resumeError || errors.resume) && (
                                <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                    {resumeError || errors.resume}
                                </p>
                            )}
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
                            {t('admin.profile.saveProfile')}
                        </Button>
                    </div>
                </form>
            </div>
        </AdminLayout>
    );
}
