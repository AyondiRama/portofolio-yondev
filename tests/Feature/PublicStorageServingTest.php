<?php

declare(strict_types=1);

use Illuminate\Support\Facades\Storage;

it('serves public disk files through the /storage route', function () {
    Storage::fake('public');
    Storage::disk('public')->put('media/contoh.txt', 'konten publik');

    $this->get('/storage/media/contoh.txt')
        ->assertOk()
        ->assertStreamedContent('konten publik');
});

it('does not expose private disk files through the /storage route', function () {
    Storage::fake('public');
    Storage::fake('local');

    Storage::disk('local')->put('rahasia.txt', 'konten privat');

    $this->get('/storage/rahasia.txt')->assertNotFound();
});
