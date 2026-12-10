import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useI18n } from '@/lib/i18n';
import { Mail, Lock, LogIn } from 'lucide-react';

interface LoginProps {
    status?: string;
    canResetPassword?: boolean;
}

export default function Login({ status, canResetPassword = true }: LoginProps) {
    const { t } = useI18n();
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <AuthLayout
            title={t('auth.login.title')}
            subtitle={t('auth.login.subtitle')}
        >
            <Head title={t('auth.login.metaTitle')} />

            {status && (
                <Alert variant="info">{status}</Alert>
            )}

            {errors.email && (
                <Alert variant="error" title={t('auth.login.errorTitle')}>
                    {errors.email}
                </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label={t('auth.login.email')}
                    type="email"
                    autoComplete="email"
                    placeholder="email@domain.com"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    leftIcon={<Mail className="h-4 w-4" />}
                    error={errors.email}
                    required
                    autoFocus
                />

                <Input
                    label={t('auth.login.password')}
                    type="password"
                    autoComplete="current-password"
                    placeholder={t('auth.login.passwordPlaceholder')}
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    leftIcon={<Lock className="h-4 w-4" />}
                    error={errors.password}
                    required
                />

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <label className="min-h-[44px] inline-flex items-center gap-2 text-[#5c574b] dark:text-[#d8cfbe]">
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="h-4 w-4 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f] bg-white dark:bg-[#111a15]"
                        />
                        <span>{t('auth.login.remember')}</span>
                    </label>

                    {canResetPassword && (
                        <Link
                            href="/forgot-password"
                            className="min-h-[44px] inline-flex items-center font-semibold text-[#7a5d29] dark:text-[#d6bc80] hover:underline"
                        >
                            {t('auth.login.forgotPassword')}
                        </Link>
                    )}
                </div>

                <Button
                    type="submit"
                    size="md"
                    className="w-full"
                    isLoading={processing}
                    disabled={processing}
                    rightIcon={<LogIn className="h-4 w-4" />}
                >
                    {t('auth.login.submit')}
                </Button>
            </form>
        </AuthLayout>
    );
}
