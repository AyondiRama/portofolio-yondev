import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useI18n } from '@/lib/i18n';
import { Mail, ArrowLeft, Send } from 'lucide-react';

interface ForgotPasswordProps {
    status?: string;
}

export default function ForgotPassword({ status }: ForgotPasswordProps) {
    const { t } = useI18n();
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/forgot-password');
    };

    return (
        <AuthLayout
            title={t('auth.forgot.title')}
            subtitle={t('auth.forgot.subtitle')}
        >
            <Head title={t('auth.forgot.metaTitle')} />

            {status ? (
                <div className="space-y-4">
                    <Alert variant="success" title={t('auth.forgot.statusTitle')}>
                        {status}
                    </Alert>

                    <Link href="/login" className="block">
                        <Button variant="secondary" size="md" className="w-full">
                            {t('auth.forgot.backToLogin')}
                        </Button>
                    </Link>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Input
                        label={t('auth.forgot.email')}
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

                    <Button
                        type="submit"
                        size="md"
                        className="w-full"
                        isLoading={processing}
                        disabled={processing}
                        rightIcon={<Send className="h-4 w-4" />}
                    >
                        {t('auth.forgot.submit')}
                    </Button>

                    <div className="text-center pt-1">
                        <Link
                            href="/login"
                            className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c574b] hover:text-[#171712] dark:text-[#a79e8b] dark:hover:text-white"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t('auth.forgot.backToLogin')}</span>
                        </Link>
                    </div>
                </form>
            )}
        </AuthLayout>
    );
}
