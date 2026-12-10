import type { LocaleDictionaryModule } from '../types';

/**
 * Authentication screens: login, forgot password, reset password, and the
 * two-factor challenge, plus the chrome owned by the auth layout.
 */
export const authPages: LocaleDictionaryModule = {
    id: {
        auth: {
            backToSite: 'Kembali ke Situs Publik',
            securityNote: 'Akses CMS terproteksi RBAC & Rate Limiter',
            login: {
                title: 'Masuk ke Dashboard CMS',
                subtitle: 'Portal administrasi terpusat Ayondev Portofolio',
                metaTitle: 'Masuk | Admin CMS',
                errorTitle: 'Autentikasi Gagal',
                email: 'Alamat Surel',
                password: 'Kata Sandi',
                passwordPlaceholder: 'Masukkan kata sandi',
                remember: 'Ingat sesi di perangkat ini',
                forgotPassword: 'Lupa kata sandi?',
                submit: 'Masuk ke Sistem',
            },
            forgot: {
                title: 'Atur Ulang Kata Sandi',
                subtitle: 'Tautan pemulihan akan dikirimkan ke alamat surel terdaftar Anda',
                metaTitle: 'Lupa Kata Sandi',
                statusTitle: 'Permintaan Diproses',
                backToLogin: 'Kembali ke Halaman Masuk',
                email: 'Alamat Surel Terdaftar',
                submit: 'Kirim Tautan Atur Ulang',
            },
            reset: {
                title: 'Buat Kata Sandi Baru',
                subtitle: 'Pastikan kata sandi baru memenuhi panjang dan kompleksitas minimum',
                metaTitle: 'Atur Ulang Kata Sandi',
                errorTitle: 'Pembaruan Gagal',
                email: 'Alamat Surel',
                password: 'Kata Sandi Baru',
                passwordPlaceholder: 'Minimal 8 karakter',
                passwordConfirmation: 'Konfirmasi Kata Sandi Baru',
                passwordConfirmationPlaceholder: 'Ulangi kata sandi baru',
                submit: 'Simpan Kata Sandi Baru',
            },
            twoFactor: {
                title: 'Autentikasi Dua Faktor (2FA)',
                subtitle: 'Verifikasi akses tambahan sebelum memasuki Dashboard CMS',
                metaTitle: 'Verifikasi Dua Faktor | AYONDEV',
                errorTitle: 'Verifikasi Gagal',
                recoveryCode: 'Kode Pemulihan Darurat',
                recoveryCodePlaceholder: 'Masukkan kode pemulihan',
                recoveryCodeHint:
                    'Masukkan salah satu kode pemulihan satu kali pakai yang Anda simpan saat aktivasi 2FA.',
                submit: 'Konfirmasi Masuk',
            },
        },
    },
    en: {
        auth: {
            backToSite: 'Back to Public Site',
            securityNote: 'CMS access protected by RBAC & Rate Limiter',
            login: {
                title: 'Sign in to the CMS Dashboard',
                subtitle: 'Central administration portal for Ayondev Portofolio',
                metaTitle: 'Sign in | Admin CMS',
                errorTitle: 'Authentication Failed',
                email: 'Email Address',
                password: 'Password',
                passwordPlaceholder: 'Enter your password',
                remember: 'Remember this session on this device',
                forgotPassword: 'Forgot your password?',
                submit: 'Sign in to System',
            },
            forgot: {
                title: 'Reset Password',
                subtitle: 'A recovery link will be sent to your registered email address',
                metaTitle: 'Forgot Password',
                statusTitle: 'Request Processed',
                backToLogin: 'Back to Login Page',
                email: 'Registered Email Address',
                submit: 'Send Reset Link',
            },
            reset: {
                title: 'Create a New Password',
                subtitle: 'Make sure the new password meets the minimum length and complexity',
                metaTitle: 'Reset Password',
                errorTitle: 'Update Failed',
                email: 'Email Address',
                password: 'New Password',
                passwordPlaceholder: 'At least 8 characters',
                passwordConfirmation: 'Confirm New Password',
                passwordConfirmationPlaceholder: 'Repeat the new password',
                submit: 'Save New Password',
            },
            twoFactor: {
                title: 'Two-Factor Authentication (2FA)',
                subtitle: 'Verify additional access before entering the CMS Dashboard',
                metaTitle: 'Two-Factor Verification | AYONDEV',
                errorTitle: 'Verification Failed',
                recoveryCode: 'Emergency Recovery Code',
                recoveryCodePlaceholder: 'Enter recovery code',
                recoveryCodeHint:
                    'Enter one of the single-use recovery codes you saved when activating 2FA.',
                submit: 'Confirm Sign In',
            },
        },
    },
};
