<?php

declare(strict_types=1);

namespace App\Http\Controllers\Public;

use App\Http\Controllers\Controller;
use App\Http\Requests\Public\ContactRequest;
use App\Mail\PortfolioContactInquiry;
use App\Models\Achievement;
use App\Models\Article;
use App\Models\Category;
use App\Models\Certificate;
use App\Models\Education;
use App\Models\Experience;
use App\Models\GitHubRepository;
use App\Models\IntegrationSyncLog;
use App\Models\Project;
use App\Models\SkillCategory;
use App\Models\Tag;
use App\Models\UserProfile;
use App\Services\AuditLogger;
use App\Services\CertificateCredentialService;
use App\Services\PublicContentLocalizer;
use App\Services\SeoService;
use App\Services\SiteSettingsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class PublicController extends Controller
{
    public function __construct(
        protected SeoService $seo,
        protected AuditLogger $auditLogger,
        protected PublicContentLocalizer $contentLocalizer,
        protected CertificateCredentialService $credentials,
        protected SiteSettingsService $siteSettings,
    ) {}

    public function home(): Response
    {
        $profile = UserProfile::with([
            'user:id,name',
            'socialLinks' => fn ($query) => $query
                ->select(['id', 'user_profile_id', 'platform', 'url', 'icon_name', 'sort_order', 'is_visible'])
                ->where('is_visible', true)
                ->orderBy('sort_order'),
        ])->first();

        $content = $this->contentLocalizer->localizeMany([
            'profile' => $profile,
            'featuredProjects' => Project::with(['category:id,name,slug', 'technologies:id,name,slug'])
                ->select([
                    'id',
                    'category_id',
                    'title',
                    'slug',
                    'short_description',
                    'role',
                    'cover_image_path',
                    'demo_url',
                    'repository_url',
                    'is_featured',
                    'sort_order',
                    'published_at',
                ])
                ->where('status', 'published')
                ->where('visibility', 'public')
                ->where('is_featured', true)
                ->orderBy('sort_order')
                ->take(4)
                ->get(),
            'featuredCertificates' => Certificate::select([
                'id',
                'title',
                'issuer',
                'credential_id',
                'credential_url',
                'verification_code',
                'holder_name',
                'app_credential_code',
                'app_credential_fingerprint',
                'credential_thumbnail_path',
                'locked_file_path',
                'issue_date',
                'expiration_date',
                'does_not_expire',
                'status',
                'is_featured',
                'sort_order',
            ])
                ->where('status', 'active')
                ->where('is_featured', true)
                ->orderBy('sort_order')
                ->take(4)
                ->get(),
            'latestArticles' => Article::with('category:id,name,slug')
                ->select([
                    'id',
                    'category_id',
                    'title',
                    'slug',
                    'excerpt',
                    'featured_image_path',
                    'reading_time_minutes',
                    'view_count',
                    'published_at',
                ])
                ->where('status', 'published')
                ->latest('published_at')
                ->take(4)
                ->get(),
        ]);

        return Inertia::render('Public/Home', [
            ...$content,
            'seo' => $this->seo->buildMeta([
                'title' => 'Muhammad Ayondi Ramadhan | AYONDEV, Full Stack Developer',
                'description' => 'Portofolio resmi Muhammad Ayondi Ramadhan (AYONDEV, dikenal juga sebagai Yondev), Full Stack Developer dan UI/UX Enthusiast yang menghubungkan eksekusi teknis IT dengan solusi bisnis berpusat pada pengguna.',
                'schemas' => [
                    $this->seo->getPersonSchema($profile),
                    $this->seo->getOrganizationSchema(),
                    $this->seo->getWebsiteSchema(),
                ],
            ]),
        ]);
    }

    public function about(): Response
    {
        $profile = UserProfile::with([
            'user:id,name',
            'socialLinks' => fn ($query) => $query
                ->select(['id', 'user_profile_id', 'platform', 'url', 'icon_name', 'sort_order', 'is_visible'])
                ->where('is_visible', true)
                ->orderBy('sort_order'),
        ])->first();

        $content = $this->contentLocalizer->localizeMany([
            'profile' => $profile,
            'educations' => Education::orderBy('sort_order')->get(),
            'experiences' => Experience::where('experience_type', 'professional')->orderBy('sort_order')->get(),
            'jobSimulations' => Experience::where('experience_type', 'job_simulation')
                ->orderByDesc('start_date')
                ->orderBy('sort_order')
                ->get(),
            'skillCategories' => SkillCategory::select(['id', 'name', 'slug', 'sort_order'])
                ->with([
                    'skills' => fn ($query) => $query
                        ->select(['id', 'category_id', 'name', 'proficiency_percent', 'icon_name', 'sort_order'])
                        ->orderBy('sort_order'),
                ])
                ->orderBy('sort_order')
                ->get(),
            'achievements' => Achievement::orderByDesc('date')->get(),
        ]);

        return Inertia::render('Public/About', [
            ...$content,
            'seo' => $this->seo->buildMeta([
                'title' => 'Tentang & Riwayat Karir | Muhammad Ayondi Ramadhan',
                'description' => 'Profil lengkap, latar belakang pendidikan, riwayat pengalaman pengembangan perangkat lunak, serta kompetensi teknis Muhammad Ayondi Ramadhan.',
                'schemas' => [
                    $this->seo->getPersonSchema($profile),
                    $this->seo->getBreadcrumbsSchema([
                        ['name' => 'Beranda', 'url' => route('home')],
                        ['name' => 'Tentang', 'url' => route('about')],
                    ]),
                ],
            ]),
        ]);
    }

    public function workExperience(): Response
    {
        $english = app()->getLocale() === 'en';
        $content = $this->contentLocalizer->localizeMany([
            'experiences' => Experience::where('experience_type', 'professional')
                ->orderByDesc('start_date')
                ->orderBy('sort_order')
                ->get(),
            'jobSimulations' => Experience::where('experience_type', 'job_simulation')
                ->orderByDesc('start_date')
                ->orderBy('sort_order')
                ->get(),
        ]);

        return Inertia::render('Public/Experience/Index', [
            ...$content,
            'seo' => $this->seo->buildMeta([
                'title' => $english
                    ? 'Work Experience | Muhammad Ayondi Ramadhan'
                    : 'Pengalaman Kerja | Muhammad Ayondi Ramadhan',
                'description' => $english
                    ? 'Professional experience, responsibilities, and outcomes recorded in Muhammad Ayondi Ramadhan’s portfolio.'
                    : 'Riwayat pengalaman profesional, tanggung jawab, dan hasil kerja yang tercatat di portofolio Muhammad Ayondi Ramadhan.',
                'schemas' => [
                    $this->seo->getBreadcrumbsSchema([
                        ['name' => $english ? 'Home' : 'Beranda', 'url' => route('home')],
                        ['name' => $english ? 'Work Experience' : 'Pengalaman Kerja', 'url' => route('experience.index')],
                    ]),
                ],
            ]),
        ]);
    }

    public function organizations(): Response
    {
        $english = app()->getLocale() === 'en';
        $content = $this->contentLocalizer->localizeMany([
            'organizations' => Experience::where('experience_type', 'organization')
                ->orderByDesc('start_date')
                ->orderBy('sort_order')
                ->get(),
        ]);

        return Inertia::render('Public/Organizations/Index', [
            ...$content,
            'seo' => $this->seo->buildMeta([
                'title' => $english
                    ? 'Organization Experience | Muhammad Ayondi Ramadhan'
                    : 'Pengalaman Organisasi | Muhammad Ayondi Ramadhan',
                'description' => $english
                    ? 'Organization roles, contributions, and documented outcomes from Muhammad Ayondi Ramadhan.'
                    : 'Riwayat jabatan, kontribusi, dan hasil kegiatan organisasi Muhammad Ayondi Ramadhan.',
                'schemas' => [
                    $this->seo->getBreadcrumbsSchema([
                        ['name' => $english ? 'Home' : 'Beranda', 'url' => route('home')],
                        ['name' => $english ? 'Organization Experience' : 'Pengalaman Organisasi', 'url' => route('organizations.index')],
                    ]),
                ],
            ]),
        ]);
    }

    public function projects(): Response
    {
        $latestSuccessfulSync = IntegrationSyncLog::query()
            ->where('service_name', 'github')
            ->where('status', 'success')
            ->latest('executed_at')
            ->value('executed_at');

        $githubRepositoriesQuery = GitHubRepository::query()
            ->where('is_private', false);

        if ($latestSuccessfulSync !== null) {
            $githubRepositoriesQuery->where('synced_at', '>=', $latestSuccessfulSync);
        }

        $content = $this->contentLocalizer->localizeMany([
            'categories' => Category::select(['id', 'name', 'slug', 'type'])->where('type', 'project')->orderBy('id')->get(),
            'projects' => Project::with(['category:id,name,slug', 'technologies:id,name,slug'])
                ->select([
                    'id',
                    'category_id',
                    'title',
                    'slug',
                    'short_description',
                    'role',
                    'status',
                    'visibility',
                    'start_date',
                    'end_date',
                    'is_featured',
                    'sort_order',
                    'cover_image_path',
                    'demo_url',
                    'repository_url',
                    'published_at',
                ])
                ->where('status', 'published')
                ->where('visibility', 'public')
                ->orderBy('sort_order')
                ->get(),
        ]);

        return Inertia::render('Public/Projects/Index', [
            ...$content,
            'githubRepositories' => $githubRepositoriesQuery
                ->orderByDesc('stars_count')
                ->orderBy('name')
                ->get([
                    'id',
                    'github_repo_id',
                    'project_id',
                    'name',
                    'full_name',
                    'html_url',
                    'description',
                    'language',
                    'stars_count',
                    'forks_count',
                    'synced_at',
                ]),
            'seo' => $this->seo->buildMeta([
                'title' => 'Portofolio Proyek & Studi Kasus | AYONDEV',
                'description' => 'Eksplorasi proyek perangkat lunak, aplikasi web full-stack, desain UI/UX, dan implementasi sistem informasi.',
                'schemas' => [
                    $this->seo->getBreadcrumbsSchema([
                        ['name' => 'Beranda', 'url' => route('home')],
                        ['name' => 'Proyek', 'url' => route('projects.index')],
                    ]),
                ],
            ]),
        ]);
    }

    public function projectDetail(string $slug): Response
    {
        $project = Project::with(['category:id,name,slug', 'technologies:id,name,slug', 'media', 'links'])
            ->where('slug', $slug)
            ->where('status', 'published')
            ->where('visibility', 'public')
            ->firstOrFail();

        $localizedProject = $this->contentLocalizer->localizeMany(['project' => $project])['project'];

        return Inertia::render('Public/Projects/Show', [
            'project' => $localizedProject,
            'seo' => $this->seo->buildMeta([
                'title' => "{$localizedProject['title']} | Studi Kasus AYONDEV",
                'description' => $localizedProject['short_description'],
                'og' => [
                    'title' => $localizedProject['title'],
                    'description' => $localizedProject['short_description'],
                    'type' => 'article',
                    'image' => $this->seo->shareImageUrl($project->cover_image_path),
                ],
                'schemas' => [
                    $this->seo->getProjectSchema($project),
                    $this->seo->getBreadcrumbsSchema([
                        ['name' => 'Beranda', 'url' => route('home')],
                        ['name' => 'Proyek', 'url' => route('projects.index')],
                        ['name' => $project->title, 'url' => route('projects.show', $project->slug)],
                    ]),
                ],
            ]),
        ]);
    }

    public function certificates(): Response
    {
        return Inertia::render('Public/Certificates/Index', [
            'certificates' => $this->contentLocalizer->localize(Certificate::orderBy('sort_order')->get()),
            'seo' => $this->seo->buildMeta([
                'title' => 'Sertifikasi & Kredensial Terverifikasi | AYONDEV',
                'description' => 'Daftar sertifikat keahlian dan lisensi resmi yang dapat diverifikasi milik Muhammad Ayondi Ramadhan.',
                'schemas' => [
                    $this->seo->getBreadcrumbsSchema([
                        ['name' => 'Beranda', 'url' => route('home')],
                        ['name' => 'Sertifikat', 'url' => route('certificates.index')],
                    ]),
                ],
            ]),
        ]);
    }

    public function documentation(): Response
    {
        $english = app()->getLocale() === 'en';

        return Inertia::render('Public/Documentation/Index', [
            'seo' => $this->seo->buildMeta([
                'title' => $english
                    ? 'Activity Documentation | Muhammad Ayondi Ramadhan'
                    : 'Dokumentasi Kegiatan | Muhammad Ayondi Ramadhan',
                'description' => $english
                    ? 'Photos documenting project work, research, community activities, awards, and mentoring.'
                    : 'Foto dokumentasi proyek, riset, kegiatan komunitas, penghargaan, dan mentoring Muhammad Ayondi Ramadhan.',
                'schemas' => [
                    $this->seo->getBreadcrumbsSchema([
                        ['name' => $english ? 'Home' : 'Beranda', 'url' => route('home')],
                        ['name' => $english ? 'Activity Documentation' : 'Dokumentasi Kegiatan', 'url' => route('documentation.index')],
                    ]),
                ],
            ]),
        ]);
    }

    public function verify(Request $request): Response
    {
        $code = trim((string) $request->query('code', ''));
        $cert = null;
        $statusState = 'idle';

        if ($code !== '') {
            $cert = Certificate::where('verification_code', $code)->first();
            if ($cert) {
                $statusState = $cert->status;
                $cert->verifications()->create([
                    'ip_address' => $request->ip(),
                    'user_agent' => $request->userAgent(),
                ]);
            } else {
                $statusState = 'not_found';
            }
        }

        $sampleCodes = Certificate::query()
            ->select(['id', 'title', 'verification_code', 'status'])
            ->orderBy('sort_order')
            ->take(3)
            ->get();

        $content = $this->contentLocalizer->localizeMany([
            'certificate' => $cert,
            'sampleCodes' => $sampleCodes,
        ]);

        $schemas = [
            $this->seo->getBreadcrumbsSchema([
                ['name' => 'Beranda', 'url' => route('home')],
                ['name' => 'Verifikasi Sertifikat', 'url' => route('verify')],
            ]),
        ];

        if ($cert) {
            $schemas[] = $this->seo->getCertificateSchema($cert);
        }

        return Inertia::render('Public/Verify', [
            'initialCode' => $code,
            'statusState' => $statusState,
            'csrfToken' => csrf_token(),
            ...$content,
            'seo' => $this->seo->buildMeta([
                'title' => 'Verifikasi Publik Sertifikat | AYONDEV',
                'description' => 'Portal verifikasi resmi untuk memeriksa keaslian sertifikat dan kredensial Muhammad Ayondi Ramadhan.',
                'schemas' => $schemas,
            ]),
        ]);
    }

    public function downloadArchive(Request $request, string $code): StreamedResponse
    {
        $certificate = Certificate::where('verification_code', $code)->first();

        abort_if($certificate === null || $certificate->status !== 'active', 404);
        abort_if(! filled($certificate->locked_file_path), 404);

        $key = $request->input('key');

        abort_unless(is_string($key), 403, __('messages.invalid_credential_key'));

        $key = trim($key);

        abort_unless(
            $key !== ''
                && strlen($key) <= 128
                && $this->credentials->verifySecret($certificate, $key),
            403,
            __('messages.invalid_credential_key'),
        );
        abort_unless(Storage::disk('local')->exists($certificate->locked_file_path), 404);

        $certificate->verifications()->create([
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
        ]);

        return Storage::disk('local')->download(
            $certificate->locked_file_path,
            basename($certificate->locked_file_path),
            [
                'Content-Type' => 'application/pdf',
                'Cache-Control' => 'private, no-store, max-age=0',
                'X-Robots-Tag' => 'noindex, nofollow',
            ],
        );
    }

    public function blog(): Response
    {
        $content = $this->contentLocalizer->localizeMany([
            'categories' => Category::select(['id', 'name', 'slug', 'type'])->where('type', 'article')->get(),
            'tags' => Tag::select(['id', 'name', 'slug'])->get(),
            'articles' => Article::with(['category:id,name,slug', 'tags:id,name,slug'])
                ->select([
                    'id',
                    'category_id',
                    'title',
                    'slug',
                    'excerpt',
                    'featured_image_path',
                    'status',
                    'reading_time_minutes',
                    'view_count',
                    'published_at',
                ])
                ->where('status', 'published')
                ->latest('published_at')
                ->get(),
        ]);

        return Inertia::render('Public/Blog/Index', [
            ...$content,
            'seo' => $this->seo->buildMeta([
                'title' => 'Wawasan Teknis & Catatan Proyek | AYONDEV',
                'description' => 'Artikel teknis seputar pengembangan web full-stack, desain UI/UX, dan implementasi sistem informasi.',
                'schemas' => [
                    $this->seo->getBreadcrumbsSchema([
                        ['name' => 'Beranda', 'url' => route('home')],
                        ['name' => 'Blog', 'url' => route('blog.index')],
                    ]),
                ],
            ]),
        ]);
    }

    public function blogDetail(string $slug): Response
    {
        $article = Article::with(['author:id,name', 'category:id,name,slug', 'tags:id,name,slug'])
            ->where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        $article->increment('view_count');

        $localizedArticle = $this->contentLocalizer->localizeMany(['article' => $article])['article'];

        return Inertia::render('Public/Blog/Show', [
            'article' => $localizedArticle,
            'seo' => $this->seo->buildMeta([
                'title' => "{$localizedArticle['title']} | AYONDEV",
                'description' => $localizedArticle['excerpt'],
                'og' => [
                    'title' => $localizedArticle['title'],
                    'description' => $localizedArticle['excerpt'],
                    'type' => 'article',
                    'image' => $this->seo->shareImageUrl($article->featured_image_path),
                ],
                'schemas' => [
                    $this->seo->getArticleSchema($article),
                    $this->seo->getBreadcrumbsSchema([
                        ['name' => 'Beranda', 'url' => route('home')],
                        ['name' => 'Blog', 'url' => route('blog.index')],
                        ['name' => $article->title, 'url' => route('blog.show', $article->slug)],
                    ]),
                ],
            ]),
        ]);
    }

    public function contact(): Response
    {
        return Inertia::render('Public/Contact', [
            'seo' => $this->seo->buildMeta([
                'title' => 'Hubungi Saya | AYONDEV',
                'description' => 'Terhubung langsung dengan Muhammad Ayondi Ramadhan untuk kolaborasi proyek perangkat lunak dan desain UI/UX.',
                'schemas' => [
                    $this->seo->getBreadcrumbsSchema([
                        ['name' => 'Beranda', 'url' => route('home')],
                        ['name' => 'Kontak', 'url' => route('contact')],
                    ]),
                ],
            ]),
        ]);
    }

    public function submitContact(ContactRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $recipient = $this->siteSettings->all()['contact_email'];
        $subject = Str::squish($validated['subject']);

        if (
            ! filter_var($recipient, FILTER_VALIDATE_EMAIL)
            || (
                ! app()->environment('testing')
                && $this->mailerUsesNonDeliveryTransport((string) config('mail.default'))
            )
        ) {
            return back()->withErrors([
                'contact' => __('messages.contact_unavailable'),
            ])->withInput();
        }

        try {
            Mail::to($recipient)->send(new PortfolioContactInquiry(
                senderName: $validated['name'],
                senderEmail: $validated['email'],
                subjectLine: $subject,
                messageBody: $validated['message'],
            ));
        } catch (Throwable $exception) {
            Log::error('Portfolio contact inquiry could not be delivered.', [
                'exception' => $exception::class,
            ]);

            return back()->withErrors([
                'contact' => __('messages.contact_unavailable'),
            ])->withInput();
        }

        $this->auditLogger->log(
            event: 'contact_inquiry_submitted',
            auditableType: 'ContactMessage',
            auditableId: 0,
            newValues: [
                'message_length' => mb_strlen((string) $validated['message']),
            ],
            request: $request,
        );

        return back()->with('success', __('messages.contact_success'));
    }

    /**
     * @param  list<string>  $checkedMailers
     */
    private function mailerUsesNonDeliveryTransport(string $mailerName, array $checkedMailers = []): bool
    {
        if (in_array($mailerName, ['array', 'log'], true) || in_array($mailerName, $checkedMailers, true)) {
            return true;
        }

        $mailer = config("mail.mailers.{$mailerName}");
        if (! is_array($mailer)) {
            return true;
        }

        $checkedMailers[] = $mailerName;

        foreach ($mailer['mailers'] ?? [] as $fallbackMailer) {
            if (! is_string($fallbackMailer) || $this->mailerUsesNonDeliveryTransport($fallbackMailer, $checkedMailers)) {
                return true;
            }
        }

        return false;
    }
}
