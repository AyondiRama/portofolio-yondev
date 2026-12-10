import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useI18n } from '@/lib/i18n';
import { Lock, Mail } from 'lucide-react';

interface ResetPasswordProps {
    token: string;
    email?: string;
}

export default function ResetPassword({
    token,
    email = '',
}: ResetPasswordProps) {
    const { t } = useI18n();
    const { data, setData, post, processing, errors } = useForm({
        token,
        email,
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/reset-password');
    };

    return (
        <AuthLayout
            title={t('auth.reset.title')}
            subtitle={t('auth.reset.subtitle')}
        >
            <Head title={t('auth.reset.metaTitle')} />

            {errors.email && (
                <Alert variant="error" title={t('auth.reset.errorTitle')}>
                    {errors.email}
                </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                    label={t('auth.reset.email')}
                    type="email"
                    autoComplete="email"
                    value={data.email}
                    onChange={(e) => setData('email', e.target.value)}
                    leftIcon={<Mail className="h-4 w-4" />}
                    error={errors.email}
                    required
                />

                <Input
                    label={t('auth.reset.password')}
                    type="password"
                    autoComplete="new-password"
                    placeholder={t('auth.reset.passwordPlaceholder')}
                    value={data.password}
                    onChange={(e) => setData('password', e.target.value)}
                    leftIcon={<Lock className="h-4 w-4" />}
                    error={errors.password}
                    required
                    autoFocus
                />

                <Input
                    label={t('auth.reset.passwordConfirmation')}
                    type="password"
                    autoComplete="new-password"
                    placeholder={t('auth.reset.passwordConfirmationPlaceholder')}
                    value={data.password_confirmation}
                    onChange={(e) => setData('password_confirmation', e.target.value)}
                    leftIcon={<Lock className="h-4 w-4" />}
                    error={errors.password_confirmation}
                    required
                />

                <Button
                    type="submit"
                    size="md"
                    className="w-full"
                    isLoading={processing}
                    disabled={processing}
                >
                    {t('auth.reset.submit')}
                </Button>
            </form>
        </AuthLayout>
    );
}
