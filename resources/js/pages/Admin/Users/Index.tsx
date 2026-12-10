import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { User, Role } from '@/types';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Shield, Plus, Lock, Trash2, Power, Users as UsersIcon } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface UsersPageProps {
    users?: User[];
    roles?: Role[];
}

export default function UsersRBAC({ users = [], roles = [] }: UsersPageProps) {
    const { t } = useI18n();
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<User | null>(null);

    const createForm = useForm({
        name: '',
        email: '',
        password: '',
        role: roles[0]?.name || 'admin',
    });

    const handleCreateSubmit = () => {
        createForm.post('/admin/users', {
            onSuccess: () => {
                setIsCreateOpen(false);
                createForm.reset();
            },
        });
    };

    const handleToggleActive = (userRouteKey: string) => {
        router.patch(`/admin/users/${userRouteKey}/toggle-active`, {}, { preserveScroll: true });
    };

    const handleDelete = () => {
        if (!userToDelete) return;
        router.delete(`/admin/users/${userToDelete.route_key}`, {
            onSuccess: () => setUserToDelete(null),
        });
    };

    return (
        <AdminLayout
            title={t('admin.users.title')}
            description={t('admin.users.description')}
            actions={
                <Button
                    size="sm"
                    leftIcon={<Plus className="h-4 w-4" />}
                    onClick={() => {
                        createForm.clearErrors();
                        setIsCreateOpen(true);
                    }}
                >
                    {t('admin.users.add')}
                </Button>
            }
        >
            <Head title={t('admin.users.headTitle')} />

            <div className="space-y-6">
                <div className="p-4 rounded-xl bg-[#f4ecda] dark:bg-[#2b3327]/40 border border-[#ddcdae] dark:border-[#a8853f]/50 flex items-start sm:items-center gap-3">
                    <Shield className="h-5 w-5 text-[#7a5d29] dark:text-[#d6bc80] shrink-0" aria-hidden="true" />
                    <div className="text-xs space-y-0.5">
                        <span className="font-semibold text-[#3e3320] dark:text-white block">
                            {t('admin.users.protectionTitle')}
                        </span>
                        <p className="text-[#3e3320]/90 dark:text-[#ece1cb]">
                            {t('admin.users.protectionDescription')}
                        </p>
                    </div>
                </div>

                {users.length === 0 ? (
                    <EmptyState
                        icon={<UsersIcon className="h-8 w-8" />}
                        title={t('admin.users.emptyTitle')}
                        description={t('admin.users.emptyDescription')}
                    />
                ) : (
                    <div className="studio-surface rounded-xl overflow-hidden">
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs min-w-[660px]">
                                <thead className="bg-[#eae1cf]/70 dark:bg-[#18211b] border-b border-[#d6c9b2] dark:border-[#27332b] text-[#5c574b] dark:text-[#a79e8b] uppercase tracking-wider font-mono">
                                    <tr>
                                        <th className="p-4">{t('admin.users.colName')}</th>
                                        <th className="p-4">{t('admin.users.colEmail')}</th>
                                        <th className="p-4">{t('admin.users.colRole')}</th>
                                        <th className="p-4">{t('admin.users.colStatus')}</th>
                                        <th className="p-4">{t('admin.users.colRegistered')}</th>
                                        <th className="p-4 text-right">{t('admin.table.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#d6c9b2] dark:divide-[#27332b]">
                                    {users.map((u) => {
                                        const isAdminAccount = u.roles?.some((r) => r.name === 'admin');
                                        return (
                                            <tr
                                                key={u.id}
                                                className="hover:bg-[#eae1cf]/40 dark:hover:bg-[#18211b]/50 transition-colors"
                                            >
                                                <td className="p-4">
                                                    <div className="font-semibold text-[#171712] dark:text-white text-sm flex items-center gap-2">
                                                        <span>{u.name}</span>
                                                        {isAdminAccount && (
                                                            <span title={t('admin.users.superAdminTooltip')}>
                                                                <Lock className="h-3.5 w-3.5 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="p-4 text-[#171712] dark:text-[#e8dfce] font-mono">
                                                    {u.email}
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex flex-wrap gap-1.5">
                                                        {u.roles?.map((r) => (
                                                            <Badge
                                                                key={r.id}
                                                                variant={r.name === 'admin' ? 'info' : 'default'}
                                                                size="sm"
                                                            >
                                                                {r.name}
                                                            </Badge>
                                                        ))}
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <Badge variant={u.is_active ? 'success' : 'destructive'} size="sm">
                                                        {u.is_active ? t('status.active') : t('status.inactive')}
                                                    </Badge>
                                                </td>
                                                <td className="p-4 text-[#5c574b] dark:text-[#a79e8b] font-mono">
                                                    {formatDate(u.created_at)}
                                                </td>
                                                <td className="p-4 text-right">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => handleToggleActive(u.route_key ?? '')}
                                                            aria-label={
                                                                u.is_active
                                                                    ? t('admin.users.deactivateAria', { name: u.name })
                                                                    : t('admin.users.activateAria', { name: u.name })
                                                            }
                                                            title={u.is_active ? t('admin.users.deactivateTitle') : t('admin.users.activateTitle')}
                                                        >
                                                            <Power
                                                                className={`h-4 w-4 ${
                                                                    u.is_active
                                                                        ? 'text-[#065F46] dark:text-[#34D399]'
                                                                        : 'text-[#5c574b] dark:text-[#a79e8b]'
                                                                }`}
                                                                aria-hidden="true"
                                                            />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            onClick={() => setUserToDelete(u)}
                                                            aria-label={t('admin.users.deleteAria', { name: u.name })}
                                                            title={t('admin.users.deleteTitle')}
                                                        >
                                                            <Trash2 className="h-4 w-4 text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true" />
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>

            <Modal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                title={t('admin.users.createTitle')}
                footer={
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
                            {t('actions.cancel')}
                        </Button>
                        <Button size="sm" onClick={handleCreateSubmit} isLoading={createForm.processing}>
                            {t('admin.users.saveUser')}
                        </Button>
                    </div>
                }
            >
                <div className="space-y-3">
                    <Input
                        label={t('admin.users.fieldName')}
                        value={createForm.data.name}
                        onChange={(e) => createForm.setData('name', e.target.value)}
                        error={createForm.errors.name}
                        required
                    />
                    <Input
                        label={t('admin.users.fieldEmail')}
                        type="email"
                        value={createForm.data.email}
                        onChange={(e) => createForm.setData('email', e.target.value)}
                        error={createForm.errors.email}
                        required
                    />
                    <Input
                        label={t('admin.users.fieldPassword')}
                        type="password"
                        value={createForm.data.password}
                        onChange={(e) => createForm.setData('password', e.target.value)}
                        error={createForm.errors.password}
                        required
                    />
                    <div className="space-y-1.5">
                        <label
                            htmlFor="new-user-role"
                            className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                        >
                            {t('admin.users.fieldRole')}
                        </label>
                        <select
                            id="new-user-role"
                            value={createForm.data.role}
                            onChange={(e) => createForm.setData('role', e.target.value)}
                            className="block w-full min-h-[44px] rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm px-3"
                        >
                            {roles.map((r) => (
                                <option key={r.id} value={r.name}>
                                    {r.name}
                                </option>
                            ))}
                        </select>
                        {createForm.errors.role && (
                            <p role="alert" className="text-xs font-medium text-[#991B1B] dark:text-[#FDA4AF]">
                                {createForm.errors.role}
                            </p>
                        )}
                    </div>
                </div>
            </Modal>

            {userToDelete && (
                <Modal
                    isOpen={Boolean(userToDelete)}
                    onClose={() => setUserToDelete(null)}
                    title={t('admin.users.deleteModalTitle')}
                    description={t('admin.users.deleteModalDescription', { name: userToDelete.name })}
                    footer={
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setUserToDelete(null)}>
                                {t('actions.cancel')}
                            </Button>
                            <Button variant="destructive" size="sm" onClick={handleDelete}>
                                {t('admin.users.deleteConfirm')}
                            </Button>
                        </div>
                    }
                >
                    <Alert variant="error">
                        {t('admin.users.deleteNotice')}
                    </Alert>
                </Modal>
            )}
        </AdminLayout>
    );
}
