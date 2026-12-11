<?php

declare(strict_types=1);

use App\Http\Controllers\Admin\ArticleController as AdminArticleController;
use App\Http\Controllers\Admin\AuditLogController;
use App\Http\Controllers\Admin\CareerController;
use App\Http\Controllers\Admin\CertificateController as AdminCertificateController;
use App\Http\Controllers\Admin\CertificateCredentialController as AdminCertificateCredentialController;
use App\Http\Controllers\Admin\CustomizerController;
use App\Http\Controllers\Admin\DashboardController;
use App\Http\Controllers\Admin\IntegrationController;
use App\Http\Controllers\Admin\MediaController;
use App\Http\Controllers\Admin\ProfileController;
use App\Http\Controllers\Admin\ProjectController as AdminProjectController;
use App\Http\Controllers\Admin\SettingsController;
use App\Http\Controllers\Admin\UserController;
use App\Http\Controllers\Auth\AuthController;
use App\Http\Controllers\Public\PublicController;
use App\Http\Controllers\Public\RobotsController;
use App\Http\Controllers\Public\RssFeedController;
use App\Http\Controllers\Public\SitemapController;
use Illuminate\Support\Facades\Route;

// SEO & Search Engine Discovery
Route::get('/sitemap.xml', [SitemapController::class, 'index'])->name('sitemap');
Route::get('/sitemap_index.xml', [SitemapController::class, 'sitemapIndex'])->name('sitemap.index');
Route::get('/robots.txt', [RobotsController::class, 'index'])->name('robots');
Route::get('/feed.xml', [RssFeedController::class, 'index'])->name('feed');

// Public Portfolio Showcase
Route::get('/', [PublicController::class, 'home'])->name('home');
Route::get('/about', [PublicController::class, 'about'])->name('about');
Route::get('/experience', [PublicController::class, 'workExperience'])->name('experience.index');
Route::get('/organizations', [PublicController::class, 'organizations'])->name('organizations.index');
Route::get('/projects', [PublicController::class, 'projects'])->name('projects.index');
Route::permanentRedirect(
    '/projects/youthconnect-bem-kema-telkom',
    '/projects/bem-kema-telkom-university-community-platform',
);
Route::get('/projects/{slug}', [PublicController::class, 'projectDetail'])
    ->where('slug', '[a-z0-9-]+')
    ->name('projects.show');
Route::get('/certificates', [PublicController::class, 'certificates'])->name('certificates.index');
Route::get('/documentation', [PublicController::class, 'documentation'])->name('documentation.index');
Route::get('/verify', [PublicController::class, 'verify'])->name('verify')->middleware('throttle:verification');
Route::post('/verify/{code}/archive', [PublicController::class, 'downloadArchive'])->name('certificates.archive')->middleware('throttle:credential-download');
Route::get('/blog', [PublicController::class, 'blog'])->name('blog.index');
Route::get('/blog/{slug}', [PublicController::class, 'blogDetail'])
    ->where('slug', '[a-z0-9-]+')
    ->name('blog.show');
Route::get('/contact', [PublicController::class, 'contact'])->name('contact');
Route::post('/contact', [PublicController::class, 'submitContact'])->name('contact.submit')->middleware('throttle:5,1');

// Authentication & Password Recovery
Route::middleware('guest')->group(function () {
    Route::get('/login', [AuthController::class, 'showLogin'])->name('login');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

    Route::get('/forgot-password', [AuthController::class, 'showForgotPassword'])->name('password.request');
    Route::post('/forgot-password', [AuthController::class, 'sendResetLink'])->name('password.email')->middleware('throttle:password-reset');

    Route::get('/reset-password/{token}', [AuthController::class, 'showResetPassword'])->name('password.reset')->middleware('throttle:password-reset');
    Route::post('/reset-password', [AuthController::class, 'resetPassword'])->name('password.update')->middleware('throttle:password-reset');

    Route::get('/two-factor-challenge', [AuthController::class, 'showTwoFactorChallenge'])->name('two-factor.login');
    Route::post('/two-factor-challenge', [AuthController::class, 'verifyTwoFactorChallenge'])->name('two-factor.verify')->middleware('throttle:two-factor');
});

Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

// Admin CMS (Auth + Spatie Permission boundaries)
Route::middleware(['auth', 'password-version', 'throttle:admin'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])
        ->middleware('permission:dashboard.view')
        ->name('dashboard');

    Route::middleware('permission:profile.view')->group(function () {
        Route::get('/profile', [ProfileController::class, 'index'])->name('profile.index');
        Route::get('/career', [CareerController::class, 'index'])->name('career.index');
    });

    Route::middleware('permission:profile.update')->group(function () {
        Route::post('/profile', [ProfileController::class, 'update'])->middleware('throttle:write')->name('profile.update');
        Route::post('/career/experiences', [CareerController::class, 'storeExperience'])->middleware('throttle:write')->name('career.experiences.store');
        Route::put('/career/experiences/{experience}', [CareerController::class, 'updateExperience'])->middleware('throttle:write')->name('career.experiences.update');
        Route::delete('/career/experiences/{experience}', [CareerController::class, 'destroyExperience'])->middleware('throttle:write')->name('career.experiences.destroy');
        Route::post('/career/educations', [CareerController::class, 'storeEducation'])->middleware('throttle:write')->name('career.educations.store');
        Route::put('/career/educations/{education}', [CareerController::class, 'updateEducation'])->middleware('throttle:write')->name('career.educations.update');
        Route::delete('/career/educations/{education}', [CareerController::class, 'destroyEducation'])->middleware('throttle:write')->name('career.educations.destroy');
    });

    // Projects CRUD
    Route::get('/projects', [AdminProjectController::class, 'index'])->middleware('permission:projects.view')->name('projects.index');
    Route::get('/projects/create', [AdminProjectController::class, 'create'])->middleware('permission:projects.create')->name('projects.create');
    Route::post('/projects', [AdminProjectController::class, 'store'])->middleware(['permission:projects.create', 'throttle:write'])->name('projects.store');
    Route::get('/projects/{project}/edit', [AdminProjectController::class, 'edit'])->middleware('permission:projects.update')->name('projects.edit');
    Route::put('/projects/{project}', [AdminProjectController::class, 'update'])->middleware(['permission:projects.update', 'throttle:write'])->name('projects.update');
    Route::delete('/projects/{project}', [AdminProjectController::class, 'destroy'])->middleware(['permission:projects.delete', 'throttle:write'])->name('projects.destroy');

    // Certificates CRUD
    Route::get('/certificates', [AdminCertificateController::class, 'index'])->middleware('permission:certificates.view')->name('certificates.index');
    Route::get('/certificates/create', [AdminCertificateController::class, 'create'])->middleware('permission:certificates.create')->name('certificates.create');
    Route::post('/certificates', [AdminCertificateController::class, 'store'])->middleware(['permission:certificates.create', 'throttle:write'])->name('certificates.store');
    Route::get('/certificates/{certificate}/edit', [AdminCertificateController::class, 'edit'])->middleware('permission:certificates.update')->name('certificates.edit');
    Route::put('/certificates/{certificate}', [AdminCertificateController::class, 'update'])->middleware(['permission:certificates.update', 'throttle:write'])->name('certificates.update');
    Route::delete('/certificates/{certificate}', [AdminCertificateController::class, 'destroy'])->middleware(['permission:certificates.delete', 'throttle:write'])->name('certificates.destroy');
    Route::post('/certificates/{certificate}/credential', [AdminCertificateCredentialController::class, 'store'])->middleware(['permission:certificates.update', 'throttle:credential-issue'])->name('certificates.credential.store');

    // Articles CRUD
    Route::get('/articles', [AdminArticleController::class, 'index'])->middleware('permission:articles.view')->name('articles.index');
    Route::get('/articles/create', [AdminArticleController::class, 'create'])->middleware('permission:articles.create')->name('articles.create');
    Route::post('/articles', [AdminArticleController::class, 'store'])->middleware(['permission:articles.create', 'throttle:write'])->name('articles.store');
    Route::get('/articles/{article}/edit', [AdminArticleController::class, 'edit'])->middleware('permission:articles.update')->name('articles.edit');
    Route::put('/articles/{article}', [AdminArticleController::class, 'update'])->middleware(['permission:articles.update', 'throttle:write'])->name('articles.update');
    Route::delete('/articles/{article}', [AdminArticleController::class, 'destroy'])->middleware(['permission:articles.delete', 'throttle:write'])->name('articles.destroy');

    // Media Library CRUD
    Route::get('/media', [MediaController::class, 'index'])->middleware('permission:media.view')->name('media.index');
    Route::post('/media', [MediaController::class, 'store'])->middleware(['permission:media.upload', 'throttle:upload'])->name('media.store');
    Route::delete('/media/{media}', [MediaController::class, 'destroy'])->middleware(['permission:media.delete', 'throttle:write'])->name('media.destroy');

    // Users & RBAC
    Route::get('/users', [UserController::class, 'index'])->middleware('permission:users.view')->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->middleware(['permission:users.create', 'throttle:write'])->name('users.store');
    Route::patch('/users/{user}/toggle-active', [UserController::class, 'toggleActive'])->middleware(['permission:users.update', 'throttle:write'])->name('users.toggle-active');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->middleware(['permission:users.delete', 'throttle:write'])->name('users.destroy');

    // Integrations
    Route::get('/integrations', [IntegrationController::class, 'index'])->middleware('permission:projects.view')->name('integrations.index');
    Route::post('/integrations/sync', [IntegrationController::class, 'sync'])->middleware(['permission:projects.update', 'throttle:integration-sync'])->name('integrations.sync');

    // Audit Logs
    Route::get('/audit-logs', [AuditLogController::class, 'index'])->middleware('permission:audit.view')->name('audit-logs.index');

    // System Settings & Visual Customizer
    Route::get('/settings', [SettingsController::class, 'index'])->middleware('permission:settings.view')->name('settings.index');
    Route::post('/settings', [SettingsController::class, 'update'])->middleware(['permission:settings.update', 'throttle:write'])->name('settings.update');
    Route::post('/settings/appearance', [SettingsController::class, 'updateAppearance'])->middleware(['permission:settings.update', 'throttle:write'])->name('settings.appearance.update');

    Route::get('/customizer', [CustomizerController::class, 'index'])->middleware('permission:settings.view')->name('customizer.index');
    Route::post('/customizer', [CustomizerController::class, 'update'])->middleware(['permission:settings.update', 'throttle:write'])->name('customizer.update');
    Route::post('/customizer/reset', [CustomizerController::class, 'reset'])->middleware(['permission:settings.update', 'throttle:write'])->name('customizer.reset');
});
