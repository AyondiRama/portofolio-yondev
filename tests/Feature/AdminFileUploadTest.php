<?php

declare(strict_types=1);

use App\Models\Article;
use App\Models\Certificate;
use App\Models\Media;
use App\Models\Project;
use App\Models\User;
use App\Models\UserProfile;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Spatie\Permission\Models\Permission;

beforeEach(function () {
    foreach ([
        'projects.create',
        'projects.update',
        'articles.create',
        'profile.update',
        'media.upload',
        'certificates.create',
    ] as $permission) {
        Permission::firstOrCreate(['name' => $permission, 'guard_name' => 'web']);
    }
});

function uploadAdministrator(string ...$permissions): User
{
    $user = User::factory()->create();

    if ($permissions !== []) {
        $user->givePermissionTo($permissions);
    }

    session()->put('auth.password_fingerprint', $user->passwordFingerprint());

    return $user;
}

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function projectUploadPayload(array $overrides = []): array
{
    return array_merge([
        'title' => 'Proyek Uji Unggahan Portofolio',
        'short_description' => 'Ringkasan singkat proyek.',
        'description' => 'Deskripsi lengkap proyek.',
        'status' => 'draft',
        'visibility' => 'public',
    ], $overrides);
}

/**
 * @param  array<string, mixed>  $overrides
 * @return array<string, mixed>
 */
function articleUploadPayload(array $overrides = []): array
{
    return array_merge([
        'title' => 'Artikel Uji Unggah',
        'content' => 'Konten artikel untuk pengujian.',
        'status' => 'draft',
    ], $overrides);
}

it('rejects a project cover image larger than 1 MB', function () {
    $user = uploadAdministrator('projects.create');

    $this->actingAs($user)
        ->post('/admin/projects', projectUploadPayload([
            'cover_image' => UploadedFile::fake()->image('cover.jpg')->size(2048),
        ]))
        ->assertSessionHasErrors('cover_image');

    expect(Project::where('title', 'Proyek Uji Unggahan Portofolio')->exists())->toBeFalse();
});

it('stores a project cover image within the size limit', function () {
    Storage::fake('public');
    $user = uploadAdministrator('projects.create');

    $this->actingAs($user)
        ->post('/admin/projects', projectUploadPayload([
            'cover_image' => UploadedFile::fake()->image('cover.jpg', 640, 480)->size(512),
        ]))
        ->assertRedirect('/admin/projects');

    $project = Project::where('title', 'Proyek Uji Unggahan Portofolio')->firstOrFail();

    expect($project->cover_image_path)->not->toBeNull();
    Storage::disk('public')->assertExists($project->cover_image_path);
});

it('replaces the stored project cover image on update', function () {
    Storage::fake('public');
    $user = uploadAdministrator('projects.update');

    Storage::disk('public')->put('projects/lama.jpg', 'konten lama');

    $project = Project::create([
        'title' => 'Proyek Lama',
        'slug' => 'proyek-lama',
        'short_description' => 'Ringkasan lama.',
        'description' => 'Deskripsi lama.',
        'status' => 'draft',
        'visibility' => 'public',
        'cover_image_path' => 'projects/lama.jpg',
    ]);

    $this->actingAs($user)
        ->put(route('admin.projects.update', $project), projectUploadPayload([
            'cover_image' => UploadedFile::fake()->image('baru.jpg', 320, 240)->size(256),
        ]))
        ->assertRedirect('/admin/projects');

    $fresh = $project->fresh();

    expect($fresh->cover_image_path)->not->toBe('projects/lama.jpg');
    Storage::disk('public')->assertExists($fresh->cover_image_path);
    Storage::disk('public')->assertMissing('projects/lama.jpg');
});

it('rejects an article featured image larger than 1 MB', function () {
    $user = uploadAdministrator('articles.create');

    $this->actingAs($user)
        ->post('/admin/articles', articleUploadPayload([
            'featured_image' => UploadedFile::fake()->image('featured.jpg')->size(2048),
        ]))
        ->assertSessionHasErrors('featured_image');

    expect(Article::where('title', 'Artikel Uji Unggah')->exists())->toBeFalse();
});

it('stores an article featured image within the size limit', function () {
    Storage::fake('public');
    $user = uploadAdministrator('articles.create');

    $this->actingAs($user)
        ->post('/admin/articles', articleUploadPayload([
            'featured_image' => UploadedFile::fake()->image('featured.jpg', 640, 360)->size(512),
        ]))
        ->assertRedirect('/admin/articles')
        ->assertSessionHasNoErrors();

    $article = Article::where('title', 'Artikel Uji Unggah')->firstOrFail();

    expect($article->featured_image_path)->not->toBeNull();
    Storage::disk('public')->assertExists($article->featured_image_path);
});

it('rejects an avatar larger than 1 MB', function () {
    $user = uploadAdministrator('profile.update');
    UserProfile::create(['user_id' => $user->id, 'headline' => 'Arsitek', 'years_of_experience' => 5]);

    $this->actingAs($user)
        ->post('/admin/profile', [
            'headline' => 'Arsitek Perangkat Lunak',
            'years_of_experience' => 5,
            'avatar' => UploadedFile::fake()->image('avatar.jpg')->size(2048),
        ])
        ->assertSessionHasErrors('avatar');
});

it('stores an avatar within the size limit', function () {
    Storage::fake('public');
    $user = uploadAdministrator('profile.update');
    UserProfile::create(['user_id' => $user->id, 'headline' => 'Arsitek', 'years_of_experience' => 5]);

    $this->actingAs($user)
        ->post('/admin/profile', [
            'headline' => 'Arsitek Perangkat Lunak',
            'years_of_experience' => 5,
            'avatar' => UploadedFile::fake()->image('avatar.jpg', 256, 256)->size(128),
        ])
        ->assertRedirect();

    $profile = UserProfile::where('user_id', $user->id)->firstOrFail();

    expect($profile->avatar_path)->not->toBeNull();
    Storage::disk('public')->assertExists($profile->avatar_path);
});

it('rejects a resume larger than 1 MB', function () {
    $user = uploadAdministrator('profile.update');
    UserProfile::create(['user_id' => $user->id, 'headline' => 'Arsitek', 'years_of_experience' => 5]);

    $this->actingAs($user)
        ->post('/admin/profile', [
            'headline' => 'Arsitek Perangkat Lunak',
            'years_of_experience' => 5,
            'resume' => UploadedFile::fake()->create('resume.pdf', 2048, 'application/pdf'),
        ])
        ->assertSessionHasErrors('resume');
});

it('rejects a media upload larger than 20 MB', function () {
    $user = uploadAdministrator('media.upload');

    $this->actingAs($user)
        ->post('/admin/media', [
            'file' => UploadedFile::fake()->image('foto-batas-uji.jpg')->size(20481),
        ])
        ->assertSessionHasErrors('file');

    expect(Media::where('original_name', 'foto-batas-uji.jpg')->exists())->toBeFalse();
});

it('stores a media upload within the size limit', function () {
    Storage::fake('public');
    $user = uploadAdministrator('media.upload');

    $this->actingAs($user)
        ->post('/admin/media', [
            'file' => UploadedFile::fake()->image('foto-unggah-uji.jpg', 320, 240)->size(512),
            'category' => 'certificate',
        ])
        ->assertRedirect();

    $media = Media::where('original_name', 'foto-unggah-uji.jpg')->firstOrFail();

    expect($media->category)->toBe('certificate');
    Storage::disk('public')->assertExists($media->storage_name);
});

it('stores readable text documents in the selected category', function () {
    Storage::fake('public');
    $user = uploadAdministrator('media.upload');

    $this->actingAs($user)
        ->post('/admin/media', [
            'file' => UploadedFile::fake()->createWithContent('certificate-uji-unggah.txt', 'Certificate of completion'),
            'category' => 'document',
        ])
        ->assertRedirect();

    $media = Media::where('original_name', 'certificate-uji-unggah.txt')->firstOrFail();

    expect($media->category)->toBe('document');
    Storage::disk('public')->assertExists($media->storage_name);
});

it('rejects unknown media categories', function () {
    $user = uploadAdministrator('media.upload');

    $this->actingAs($user)
        ->post('/admin/media', [
            'file' => UploadedFile::fake()->image('foto-kategori-invalid.jpg'),
            'category' => 'private',
        ])
        ->assertSessionHasErrors('category');

    expect(Media::where('original_name', 'foto-kategori-invalid.jpg')->exists())->toBeFalse();
});

it('rejects a certificate private file larger than 1 MB', function () {
    $user = uploadAdministrator('certificates.create');

    $this->actingAs($user)
        ->post('/admin/certificates', [
            'title' => 'Sertifikat Uji Batas Ukuran',
            'issuer' => 'Penyedia Cloud',
            'issue_date' => '2025-01-01',
            'status' => 'active',
            'private_file' => UploadedFile::fake()->create('sertifikat.pdf', 2048, 'application/pdf'),
        ])
        ->assertSessionHasErrors('private_file');

    expect(Certificate::where('title', 'Sertifikat Uji Batas Ukuran')->exists())->toBeFalse();
});

it('forbids uploading a project cover without the create permission', function () {
    $user = uploadAdministrator();

    $this->actingAs($user)
        ->post('/admin/projects', projectUploadPayload([
            'cover_image' => UploadedFile::fake()->image('cover.jpg'),
        ]))
        ->assertForbidden();
});

it('forbids uploading an article featured image without the create permission', function () {
    $user = uploadAdministrator();

    $this->actingAs($user)
        ->post('/admin/articles', articleUploadPayload([
            'featured_image' => UploadedFile::fake()->image('featured.jpg'),
        ]))
        ->assertForbidden();
});

it('forbids uploading an avatar without the update permission', function () {
    $user = uploadAdministrator();

    $this->actingAs($user)
        ->post('/admin/profile', [
            'headline' => 'Arsitek Perangkat Lunak',
            'years_of_experience' => 5,
            'avatar' => UploadedFile::fake()->image('avatar.jpg'),
        ])
        ->assertForbidden();
});

it('forbids uploading media without the upload permission', function () {
    $user = uploadAdministrator();

    $this->actingAs($user)
        ->post('/admin/media', [
            'file' => UploadedFile::fake()->image('foto.jpg'),
        ])
        ->assertForbidden();
});
