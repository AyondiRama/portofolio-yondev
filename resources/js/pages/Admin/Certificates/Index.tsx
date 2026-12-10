import React, { useEffect, useState } from 'react';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Certificate, CredentialPlacement, GeneratedCredential } from '@/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import {
    Plus, Edit2, Trash2, ShieldCheck, Copy, Check, Award, KeyRound, Fingerprint,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface CertificatesListProps {
    certificates?: Certificate[];
    credential?: GeneratedCredential | null;
}

export default function CertificatesList({
    certificates = [],
    credential = null,
}: CertificatesListProps) {
    const { t } = useI18n();
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [certToDelete, setCertToDelete] = useState<Certificate | null>(null);
    const [credentialCert, setCredentialCert] = useState<Certificate | null>(null);
    const [generated, setGenerated] = useState<GeneratedCredential | null>(null);

    const credentialForm = useForm({
        holder_name: '',
        placement: 'both' as CredentialPlacement,
    });

    useEffect(() => {
        if (credential) {
            setGenerated(credential);
        }
    }, [credential?.code]);

    const copyToClipboard = (value: string) => {
        navigator.clipboard?.writeText(value);
        setCopiedCode(value);
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleDelete = () => {
        if (!certToDelete) return;
        router.delete(`/admin/certificates/${certToDelete.route_key}`, {
            onSuccess: () => setCertToDelete(null),
        });
    };

    const openCredentialDialog = (certificate: Certificate) => {
        credentialForm.clearErrors();
        credentialForm.setData({
            holder_name: certificate.holder_name || '',
            placement: certificate.app_credential_placement || 'both',
        });
        setCredentialCert(certificate);
    };

    const submitCredential = () => {
        if (!credentialCert) return;

        credentialForm.post(`/admin/certificates/${credentialCert.route_key}/credential`, {
            preserveScroll: true,
            onSuccess: () => setCredentialCert(null),
        });
    };

    const placementHelp = {
        filename: t('admin.certificates.credentialPlacementFilenameHelp'),
        thumbnail: t('admin.certificates.credentialPlacementThumbnailHelp'),
        both: t('admin.certificates.credentialPlacementBothHelp'),
    }[credentialForm.data.placement];

    return (
        <AdminLayout
            title={t('admin.certificates.title')}
            description={t('admin.certificates.description')}
            actions={
                <Link href="/admin/certificates/create">
                    <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                        {t('admin.certificates.issue')}
                    </Button>
                </Link>
            }
        >
            <Head title={t('admin.certificates.headTitle')} />

            <div className="space-y-4">
                {certificates.length === 0 ? (
                    <EmptyState
                        icon={<Award className="h-8 w-8" />}
                        title={t('admin.certificates.emptyTitle')}
                        description={t('admin.certificates.emptyDescription')}
                        actionLabel={t('admin.certificates.issue')}
                        onAction={() => router.visit('/admin/certificates/create')}
                    />
                ) : (
                    <div className="studio-surface rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs min-w-[900px]">
                                <thead className="bg-[#eae1cf]/70 dark:bg-[#18211b] border-b border-[#d6c9b2] dark:border-[#27332b] text-[#5c574b] dark:text-[#a79e8b] uppercase tracking-wider font-mono">
                                    <tr>
                                        <th className="p-4">{t('admin.certificates.colName')}</th>
                                        <th className="p-4">{t('admin.certificates.colIssuer')}</th>
                                        <th className="p-4">{t('admin.certificates.colCode')}</th>
                                        <th className="p-4">{t('admin.certificates.credentialCol')}</th>
                                        <th className="p-4">{t('admin.certificates.colStatus')}</th>
                                        <th className="p-4">{t('admin.certificates.colIssueDate')}</th>
                                        <th className="p-4 text-right">{t('admin.table.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#d6c9b2] dark:divide-[#27332b]">
                                    {certificates.map((c) => (
                                        <tr
                                            key={c.id}
                                            className="hover:bg-[#eae1cf]/40 dark:hover:bg-[#18211b]/50 transition-colors"
                                        >
                                            <td className="p-4">
                                                <div className="font-semibold text-[#171712] dark:text-white text-sm">
                                                    {c.title}
                                                </div>
                                                {c.credential_id && (
                                                    <span className="text-xs text-[#5c574b] dark:text-[#a79e8b] font-mono">
                                                        ID: {c.credential_id}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-4 text-[#171712] dark:text-[#e8dfce]">
                                                {c.issuer}
                                            </td>
                                            <td className="p-4">
                                                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#eae1cf] dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b] font-mono text-xs text-[#7a5d29] dark:text-[#d6bc80]">
                                                    <span>{c.verification_code}</span>
                                                    <button
                                                        type="button"
                                                        onClick={() => copyToClipboard(c.verification_code)}
                                                        className="p-1.5 rounded text-[#5c574b] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:text-white"
                                                        aria-label={t('admin.certificates.copyAria', { code: c.verification_code })}
                                                        title={t('admin.certificates.copyTitle')}
                                                    >
                                                        {copiedCode === c.verification_code ? (
                                                            <Check className="h-3.5 w-3.5 text-[#065F46] dark:text-[#34D399]" aria-hidden="true" />
                                                        ) : (
                                                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                {c.app_credential_code ? (
                                                    <div className="space-y-0.5">
                                                        <span className="block font-mono text-xs font-semibold text-[#7a5d29] dark:text-[#d6bc80]">
                                                            {c.app_credential_code}
                                                        </span>
                                                        <span className="flex items-center gap-1 font-mono text-[10px] text-[#5c574b] dark:text-[#a79e8b]">
                                                            <Fingerprint className="h-3 w-3" aria-hidden="true" />
                                                            {c.app_credential_fingerprint}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    <span className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                                        {t('admin.certificates.credentialMissing')}
                                                    </span>
                                                )}
                                            </td>
                                            <td className="p-4">
                                                <Badge
                                                    variant={
                                                        c.status === 'active'
                                                            ? 'success'
                                                            : c.status === 'expired'
                                                            ? 'warning'
                                                            : 'destructive'
                                                    }
                                                    size="sm"
                                                >
                                                    {c.status}
                                                </Badge>
                                            </td>
                                            <td className="p-4 text-[#5c574b] dark:text-[#a79e8b] font-mono">
                                                {formatDate(c.issue_date)}
                                            </td>
                                            <td className="p-4 text-right">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <a
                                                        href={`/verify?code=${c.verification_code}`}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        aria-label={t('admin.certificates.verifyAria', { title: c.title })}
                                                        title={t('admin.certificates.verifyTitle')}
                                                        className="h-11 w-11 inline-flex items-center justify-center rounded-lg text-[#7a5d29] dark:text-[#d6bc80] hover:bg-[#eae1cf] dark:hover:bg-[#18211b] transition-colors"
                                                    >
                                                        <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                                                    </a>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={t('admin.certificates.credentialGenerateAria', { title: c.title })}
                                                        title={t('admin.certificates.credentialGenerate')}
                                                        onClick={() => openCredentialDialog(c)}
                                                    >
                                                        <KeyRound
                                                            className={`h-4 w-4 ${c.app_credential_code ? 'text-[#065F46] dark:text-[#34D399]' : 'text-[#7a5d29] dark:text-[#d6bc80]'}`}
                                                            aria-hidden="true"
                                                        />
                                                    </Button>
                                                    <Link href={`/admin/certificates/${c.route_key}/edit`}>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            aria-label={t('admin.certificates.editAria', { title: c.title })}
                                                        >
                                                            <Edit2 className="h-4 w-4" aria-hidden="true" />
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        aria-label={t('admin.certificates.deleteAria', { title: c.title })}
                                                        onClick={() => setCertToDelete(c)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            {credentialCert && (
                <Modal
                    isOpen={Boolean(credentialCert)}
                    onClose={() => setCredentialCert(null)}
                    title={t('admin.certificates.credentialModalTitle')}
                    description={credentialCert.title}
                    maxWidth="lg"
                    footer={
                        <div className="flex flex-wrap gap-2">
                            <Button variant="outline" size="sm" onClick={() => setCredentialCert(null)}>
                                {t('actions.cancel')}
                            </Button>
                            <Button
                                size="sm"
                                onClick={submitCredential}
                                isLoading={credentialForm.processing}
                                disabled={credentialForm.processing}
                                leftIcon={<KeyRound className="h-4 w-4" />}
                            >
                                {t('admin.certificates.credentialGenerateSubmit')}
                            </Button>
                        </div>
                    }
                >
                    <div className="space-y-4">
                        <div className="rounded-xl border border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf]/60 dark:bg-[#18211b] p-3.5 space-y-1">
                            <p className="text-xs font-mono font-semibold text-[#7a5d29] dark:text-[#d6bc80]">
                                {t('admin.certificates.credentialLayerOne')}
                            </p>
                            <p className="text-xs text-[#171712] dark:text-[#e8dfce]">
                                {credentialCert.issuer}
                            </p>
                            <p className="font-mono text-xs text-[#5c574b] dark:text-[#a79e8b]">
                                {credentialCert.credential_id || t('admin.certificates.credentialLayerOneEmpty')}
                            </p>
                            {credentialCert.credential_url && (
                                <a
                                    href={credentialCert.credential_url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="block text-xs accent-text hover:underline break-all"
                                >
                                    {credentialCert.credential_url}
                                </a>
                            )}
                            <p className="text-[11px] text-[#5c574b] dark:text-[#a79e8b]">
                                {t('admin.certificates.credentialLayerOneNote')}
                            </p>
                        </div>

                        <div className="rounded-xl border border-[#ddcdae] dark:border-[#a8853f]/50 bg-[#f4ecda]/40 dark:bg-[#2b3327]/20 p-3.5 space-y-3">
                            <div className="space-y-1">
                                <p className="text-xs font-mono font-semibold text-[#7a5d29] dark:text-[#d6bc80]">
                                    {t('admin.certificates.credentialLayerTwo')}
                                </p>
                                <p className="text-[11px] text-[#5c574b] dark:text-[#d8cfbe]">
                                    {t('admin.certificates.credentialLayerTwoNote')}
                                </p>
                            </div>

                            <Input
                                label={t('admin.certificates.credentialHolderLabel')}
                                placeholder={t('admin.certificates.credentialHolderPlaceholder')}
                                value={credentialForm.data.holder_name}
                                onChange={(e) => credentialForm.setData('holder_name', e.target.value)}
                                error={credentialForm.errors.holder_name}
                                required
                            />

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="credential-placement"
                                    className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                                >
                                    {t('admin.certificates.credentialPlacementLabel')}
                                </label>
                                <select
                                    id="credential-placement"
                                    value={credentialForm.data.placement}
                                    onChange={(e) =>
                                        credentialForm.setData('placement', e.target.value as CredentialPlacement)
                                    }
                                    className="block w-full min-h-[44px] rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm px-3"
                                >
                                    <option value="filename">{t('admin.certificates.credentialPlacementFilename')}</option>
                                    <option value="thumbnail">{t('admin.certificates.credentialPlacementThumbnail')}</option>
                                    <option value="both">{t('admin.certificates.credentialPlacementBoth')}</option>
                                </select>
                                <p className="text-[11px] text-[#5c574b] dark:text-[#a79e8b]">{placementHelp}</p>
                                {credentialForm.errors.placement && (
                                    <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                        {credentialForm.errors.placement}
                                    </p>
                                )}
                            </div>
                        </div>

                        {credentialCert.app_credential_code && (
                            <Alert variant="warning">
                                {t('admin.certificates.credentialRegenerateNote')}
                            </Alert>
                        )}
                    </div>
                </Modal>
            )}

            {generated && (
                <Modal
                    isOpen={Boolean(generated)}
                    onClose={() => setGenerated(null)}
                    title={t('admin.certificates.credentialOnceTitle')}
                    description={generated.code}
                    maxWidth="lg"
                    footer={
                        <div className="flex flex-wrap gap-2">
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => copyToClipboard(generated.secret)}
                                leftIcon={
                                    copiedCode === generated.secret ? (
                                        <Check className="h-3.5 w-3.5" />
                                    ) : (
                                        <Copy className="h-3.5 w-3.5" />
                                    )
                                }
                            >
                                {copiedCode === generated.secret
                                    ? t('admin.certificates.credentialCopied')
                                    : t('admin.certificates.credentialCopySecret')}
                            </Button>
                            <Button size="sm" onClick={() => setGenerated(null)}>
                                {t('admin.certificates.credentialClose')}
                            </Button>
                        </div>
                    }
                >
                    <div className="space-y-4">
                        <Alert variant="warning">{t('admin.certificates.credentialOnceWarning')}</Alert>

                        <div className="rounded-xl bg-[#0B1220] border border-[#8a6a2f]/40 p-4 space-y-3">
                            <div className="space-y-1">
                                <p className="text-[11px] font-mono uppercase tracking-wider text-[#d6bc80]">
                                    {t('admin.certificates.credentialCodeLabel')}
                                </p>
                                <div className="flex items-center justify-between gap-3">
                                    <p className="font-mono text-lg font-bold text-white break-all">
                                        {generated.code}
                                    </p>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={t('admin.certificates.credentialCopyCode')}
                                        onClick={() => copyToClipboard(generated.code)}
                                        className="text-[#d6bc80] hover:bg-white/10"
                                    >
                                        {copiedCode === generated.code ? (
                                            <Check className="h-4 w-4" aria-hidden="true" />
                                        ) : (
                                            <Copy className="h-4 w-4" aria-hidden="true" />
                                        )}
                                    </Button>
                                </div>
                            </div>

                            <div className="pt-3 border-t border-white/10 space-y-1">
                                <p className="text-[11px] font-mono uppercase tracking-wider text-[#d6bc80]">
                                    {t('admin.certificates.credentialSecretLabel')}
                                </p>
                                <p className="font-mono text-sm text-[#E2E8F0] break-all">{generated.secret}</p>
                            </div>

                            <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                                <p className="text-[11px] font-mono uppercase tracking-wider text-[#d6bc80]">
                                    {t('admin.certificates.credentialFingerprintLabel')}
                                </p>
                                <p className="font-mono text-xs text-[#E2E8F0]">{generated.fingerprint}</p>
                            </div>
                        </div>

                        {generated.thumbnail_path && (
                            <img
                                src={`/storage/${generated.thumbnail_path}`}
                                alt={t('admin.certificates.credentialThumbnailAlt', { code: generated.code })}
                                width={640}
                                height={400}
                                className="w-full rounded-xl border border-[#d6c9b2] dark:border-[#27332b]"
                            />
                        )}

                        <div className="text-xs text-[#5c574b] dark:text-[#a79e8b] space-y-1">
                            {generated.locked_file_path ? (
                                <p className="break-all font-mono">
                                    {t('admin.certificates.credentialLockedFileLabel')}: {generated.locked_file_path}
                                </p>
                            ) : (
                                <p>{t('admin.certificates.credentialNoArchiveNote')}</p>
                            )}
                            <p>{t('admin.certificates.credentialReadyNote')}</p>
                        </div>
                    </div>
                </Modal>
            )}

            {certToDelete && (
                <Modal
                    isOpen={Boolean(certToDelete)}
                    onClose={() => setCertToDelete(null)}
                    title={t('admin.certificates.deleteTitle')}
                    description={t('admin.certificates.deleteDescription', { title: certToDelete.title })}
                    footer={
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setCertToDelete(null)}>
                                {t('actions.cancel')}
                            </Button>
                            <Button variant="destructive" size="sm" onClick={handleDelete}>
                                {t('admin.certificates.deleteConfirm')}
                            </Button>
                        </div>
                    }
                >
                    <Alert variant="error">
                        {t('admin.certificates.deleteNotice')}
                    </Alert>
                </Modal>
            )}
        </AdminLayout>
    );
}
