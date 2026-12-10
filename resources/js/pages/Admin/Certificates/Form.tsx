import React, { useRef, useState } from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Certificate } from '@/types';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ArrowLeft, Save, Upload, Lock, FileText, X, KeyRound, Fingerprint, ShieldCheck } from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { formatDate } from '@/lib/utils';

interface CertificateFormProps {
    certificate?: Certificate;
}

export default function CertificateForm({ certificate }: CertificateFormProps) {
    const { t } = useI18n();
    const isEdit = Boolean(certificate);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [privateFileError, setPrivateFileError] = useState<string | null>(null);

    const { data, setData, post, transform, processing, errors } = useForm({
        title: certificate?.title || '',
        issuer: certificate?.issuer || '',
        credential_id: certificate?.credential_id || '',
        credential_url: certificate?.credential_url || '',
        verification_code:
            certificate?.verification_code ||
            'CERT-' + Math.random().toString(36).substring(2, 9).toUpperCase(),
        issue_date: certificate?.issue_date ? String(certificate.issue_date).substring(0, 10) : '',
        expiration_date: certificate?.expiration_date
            ? String(certificate.expiration_date).substring(0, 10)
            : '',
        does_not_expire: certificate?.does_not_expire ?? true,
        status: certificate?.status || ('active' as 'active' | 'expired' | 'revoked'),
        revoked_reason: certificate?.revoked_reason || '',
        private_file: null as File | null,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEdit && certificate) {
            transform((formData) => ({ ...formData, _method: 'put' }));
            post(`/admin/certificates/${certificate.route_key}`, { forceFormData: true });
        } else {
            transform((formData) => formData);
            post('/admin/certificates', { forceFormData: true });
        }
    };

    return (
        <AdminLayout
            title={isEdit ? t('admin.certificates.editHeading', { title: certificate?.title ?? '' }) : t('admin.certificates.createTitle')}
            description={t('admin.certificates.formDescription')}
            actions={
                <div className="flex gap-2">
                    <Link href="/admin/certificates">
                        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                            {t('actions.cancel')}
                        </Button>
                    </Link>
                    <Button
                        size="sm"
                        onClick={handleSubmit}
                        isLoading={processing}
                        disabled={processing}
                        leftIcon={<Save className="h-4 w-4" />}
                    >
                        {isEdit ? t('admin.certificates.updateCertificate') : t('admin.certificates.saveCertificate')}
                    </Button>
                </div>
            }
        >
            <Head title={isEdit ? t('admin.certificates.editHeadTitle') : t('admin.certificates.createHeadTitle')} />

            <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
                <Card className="space-y-4">
                    <h2 className="text-base font-bold text-[#171712] dark:text-white">
                        {t('admin.certificates.sectionDetail')}
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label={t('admin.certificates.fieldTitle')}
                            placeholder={t('admin.certificates.titlePlaceholder')}
                            value={data.title}
                            onChange={(e) => setData('title', e.target.value)}
                            error={errors.title}
                            required
                        />
                        <Input
                            label={t('admin.certificates.fieldIssuer')}
                            placeholder={t('admin.certificates.issuerPlaceholder')}
                            value={data.issuer}
                            onChange={(e) => setData('issuer', e.target.value)}
                            error={errors.issuer}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label={t('admin.certificates.fieldCredentialId')}
                            placeholder={t('admin.certificates.credentialIdPlaceholder')}
                            value={data.credential_id}
                            onChange={(e) => setData('credential_id', e.target.value)}
                            error={errors.credential_id}
                        />
                        <Input
                            label={t('admin.certificates.fieldVerificationCode')}
                            value={data.verification_code}
                            onChange={(e) => setData('verification_code', e.target.value)}
                            error={errors.verification_code}
                            className="font-mono"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label={t('admin.certificates.fieldCredentialUrl')}
                            placeholder="https://verify.example.com/..."
                            value={data.credential_url}
                            onChange={(e) => setData('credential_url', e.target.value)}
                            error={errors.credential_url}
                        />
                        <div className="space-y-1.5">
                            <label
                                htmlFor="cert-status"
                                className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                            >
                                {t('admin.certificates.fieldStatus')}
                            </label>
                            <select
                                id="cert-status"
                                value={data.status}
                                onChange={(e) =>
                                    setData('status', e.target.value as 'active' | 'expired' | 'revoked')
                                }
                                className="block w-full min-h-[44px] rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm px-3"
                            >
                                <option value="active">{t('admin.certificates.statusActive')}</option>
                                <option value="expired">{t('admin.certificates.statusExpired')}</option>
                                <option value="revoked">{t('admin.certificates.statusRevoked')}</option>
                            </select>
                            {errors.status && (
                                <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                    {errors.status}
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <Input
                            label={t('admin.certificates.fieldIssueDate')}
                            type="date"
                            value={data.issue_date}
                            onChange={(e) => setData('issue_date', e.target.value)}
                            error={errors.issue_date}
                            required
                        />

                        <div className="space-y-2">
                            <Input
                                label={t('admin.certificates.fieldExpirationDate')}
                                type="date"
                                disabled={data.does_not_expire}
                                value={data.expiration_date}
                                onChange={(e) => setData('expiration_date', e.target.value)}
                                error={errors.expiration_date}
                            />
                            <label className="min-h-[40px] inline-flex items-center gap-2 text-xs text-[#171712] dark:text-[#e8dfce]">
                                <input
                                    type="checkbox"
                                    checked={data.does_not_expire}
                                    onChange={(e) => setData('does_not_expire', e.target.checked)}
                                    className="h-4 w-4 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f]"
                                />
                                <span>{t('admin.certificates.fieldDoesNotExpire')}</span>
                            </label>
                        </div>
                    </div>

                    {data.status === 'revoked' && (
                        <Input
                            label={t('admin.certificates.fieldRevokedReason')}
                            placeholder={t('admin.certificates.revokedReasonPlaceholder')}
                            value={data.revoked_reason}
                            onChange={(e) => setData('revoked_reason', e.target.value)}
                            error={errors.revoked_reason}
                        />
                    )}
                </Card>

                <Card className="space-y-4 border-[#ddcdae] dark:border-[#a8853f]/50 bg-[#f4ecda]/40 dark:bg-[#2b3327]/20">
                    <div className="flex items-center gap-2 text-[#7a5d29] dark:text-[#d6bc80] font-semibold text-sm">
                        <Lock className="h-4 w-4" aria-hidden="true" />
                        <span>{t('admin.certificates.sectionPrivateFile')}</span>
                    </div>
                    <p className="text-xs text-[#5c574b] dark:text-[#d8cfbe]">
                        {t('admin.certificates.privateFileDescription')}
                    </p>
                    <div className="p-6 border-2 border-dashed border-[#ddcdae] dark:border-[#a8853f]/50 rounded-xl text-center space-y-3 bg-white/80 dark:bg-[#111a15]/80">
                        <Upload className="h-7 w-7 text-[#7a5d29] dark:text-[#d6bc80] mx-auto" aria-hidden="true" />
                        <div>
                            <label htmlFor="cert-private-file" className="text-xs font-semibold text-[#171712] dark:text-white block">
                                {t('admin.certificates.privateFileLabel')}
                            </label>
                            <input
                                ref={fileInputRef}
                                id="cert-private-file"
                                type="file"
                                accept=".pdf,application/pdf"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] || null;
                                    if (file && file.size > 1024 * 1024) {
                                        setPrivateFileError(t('admin.uploads.fileTooLarge'));
                                        setData('private_file', null);
                                        if (fileInputRef.current) fileInputRef.current.value = '';
                                        return;
                                    }
                                    setPrivateFileError(null);
                                    setData('private_file', file);
                                }}
                                className="mt-3 text-xs text-[#5c574b] dark:text-[#a79e8b] file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border file:border-[#d6c9b2] dark:file:border-[#27332b] file:bg-[#eae1cf] dark:file:bg-[#18211b] file:text-[#171712] dark:file:text-[#f3ecdd] file:font-semibold"
                            />
                        </div>

                        {data.private_file && (
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#eae1cf] dark:bg-[#18211b] text-xs">
                                <FileText className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                <span className="font-mono">{data.private_file.name}</span>
                                <button
                                    type="button"
                                    aria-label={t('admin.certificates.cancelPrivateFile')}
                                    onClick={() => {
                                        setPrivateFileError(null);
                                        setData('private_file', null);
                                        if (fileInputRef.current) fileInputRef.current.value = '';
                                    }}
                                    className="p-1 text-[#5c574b] hover:text-[#991B1B] dark:text-[#a79e8b] dark:hover:text-[#FDA4AF]"
                                >
                                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                            </div>
                        )}
                        {(privateFileError || errors.private_file) && (
                            <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                {privateFileError || errors.private_file}
                            </p>
                        )}
                    </div>
                </Card>

                <Card className="space-y-4">
                    <div className="flex items-center gap-2 text-[#7a5d29] dark:text-[#d6bc80] font-semibold text-sm">
                        <KeyRound className="h-4 w-4" aria-hidden="true" />
                        <span>{t('admin.certificates.credentialSectionTitle')}</span>
                    </div>
                    <p className="text-xs text-[#5c574b] dark:text-[#d8cfbe]">
                        {t('admin.certificates.credentialSectionDescription')}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="p-3.5 rounded-xl bg-[#eae1cf]/60 dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b] space-y-1">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#5c574b] dark:text-[#a79e8b]">
                                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                {t('admin.certificates.credentialLayerOne')}
                            </span>
                            <p className="text-xs text-[#171712] dark:text-[#e8dfce]">{certificate?.issuer}</p>
                            <p className="font-mono text-xs text-[#171712] dark:text-white break-all">
                                {certificate?.credential_id || t('admin.certificates.credentialLayerOneEmpty')}
                            </p>
                            {certificate?.credential_url && (
                                <a
                                    href={certificate.credential_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block text-xs accent-text hover:underline break-all"
                                >
                                    {certificate.credential_url}
                                </a>
                            )}
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#f4ecda]/50 dark:bg-[#2b3327]/20 border border-[#ddcdae] dark:border-[#a8853f]/50 space-y-1">
                            <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-semibold text-[#7a5d29] dark:text-[#d6bc80]">
                                <KeyRound className="h-3.5 w-3.5" aria-hidden="true" />
                                {t('admin.certificates.credentialLayerTwo')}
                            </span>
                            {certificate?.app_credential_code ? (
                                <>
                                    <p className="font-mono text-sm font-bold text-[#171712] dark:text-white break-all">
                                        {certificate.app_credential_code}
                                    </p>
                                    <p className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[#5c574b] dark:text-[#a79e8b]">
                                        <Fingerprint className="h-3 w-3" aria-hidden="true" />
                                        {certificate.app_credential_fingerprint}
                                    </p>
                                    <p className="text-[11px] text-[#5c574b] dark:text-[#a79e8b]">
                                        {certificate.app_credential_generated_at
                                            ? t('admin.certificates.credentialGeneratedAt', {
                                                  date: formatDate(certificate.app_credential_generated_at),
                                              })
                                            : null}
                                    </p>
                                    <p className="text-[11px] text-[#5c574b] dark:text-[#a79e8b]">
                                        {certificate.has_locked_archive
                                            ? t('admin.certificates.credentialReadyNote')
                                            : t('admin.certificates.credentialNoArchiveNote')}
                                    </p>
                                </>
                            ) : (
                                <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                    {t('admin.certificates.credentialEmptyHint')}
                                </p>
                            )}
                        </div>
                    </div>

                    {certificate?.credential_thumbnail_url && (
                        <img
                            src={certificate.credential_thumbnail_url}
                            alt={t('admin.certificates.credentialThumbnailAlt', {
                                code: certificate.app_credential_code ?? certificate.title,
                            })}
                            width={640}
                            height={400}
                            className="w-full max-w-md rounded-xl border border-[#d6c9b2] dark:border-[#27332b]"
                        />
                    )}

                    <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                        {certificate?.app_credential_code
                            ? t('admin.certificates.credentialEditHint')
                            : t('admin.certificates.credentialEmptyHint')}
                    </p>
                    <Link href="/admin/certificates">
                        <Button type="button" variant="subtle" size="sm" leftIcon={<KeyRound className="h-4 w-4" />}>
                            {t('admin.certificates.credentialManage')}
                        </Button>
                    </Link>
                </Card>

                <div className="flex justify-end gap-3">
                    <Link href="/admin/certificates">
                        <Button type="button" variant="secondary" size="md">
                            {t('actions.cancel')}
                        </Button>
                    </Link>
                    <Button
                        type="submit"
                        size="md"
                        isLoading={processing}
                        disabled={processing}
                        leftIcon={<Save className="h-4 w-4" />}
                    >
                        {isEdit ? t('admin.certificates.updateCertificate') : t('admin.certificates.saveCertificate')}
                    </Button>
                </div>
            </form>
        </AdminLayout>
    );
}
