import React from 'react';
import { Head, useForm } from '@inertiajs/react';
import { AuthLayout } from '@/layouts/AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useI18n } from '@/lib/i18n';
import { ShieldAlert } from 'lucide-react';

export default function TwoFactor() {
    const { t } = useI18n();

    const { data, setData, post, processing, errors } = useForm({
        recovery_code: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/two-factor-challenge');
    };

    const errorMessage = errors.recovery_code;

    return (
        <AuthLayout
            title={t('auth.twoFactor.title')}
            subtitle={t('auth.twoFactor.subtitle')}
        >
            <Head title={t('auth.twoFactor.metaTitle')} />

            {errorMessage && (
                <Alert variant="error" title={t('auth.twoFactor.errorTitle')}>
                    {errorMessage}
                </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                    <Input
                        label={t('auth.twoFactor.recoveryCode')}
                        placeholder={t('auth.twoFactor.recoveryCodePlaceholder')}
                        value={data.recovery_code}
                        onChange={(e) => setData('recovery_code', e.target.value)}
                        leftIcon={<ShieldAlert className="h-4 w-4" />}
                        className="font-mono"
                        error={errors.recovery_code}
                        required
                        autoFocus
                    />
                    <p className="text-xs text-[#5c574b] dark:text-[#a79e8b]">
                        {t('auth.twoFactor.recoveryCodeHint')}
                    </p>
                </div>

                <Button
                    type="submit"
                    size="md"
                    className="w-full"
                    isLoading={processing}
                    disabled={processing}
                >
                    {t('auth.twoFactor.submit')}
                </Button>
            </form>
        </AuthLayout>
    );
}
