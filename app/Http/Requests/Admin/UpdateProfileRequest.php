<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('profile.update') ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'headline' => ['required', 'string', 'max:255'],
            'bio_short' => ['nullable', 'string', 'max:500'],
            'bio_full' => ['nullable', 'string'],
            'location' => ['nullable', 'string', 'max:255'],
            'contact_email' => ['nullable', 'email', 'max:255'],
            'years_of_experience' => ['required', 'integer', 'min:0', 'max:70'],
            'is_available_for_hire' => ['boolean'],
            'resume' => ['nullable', 'file', 'mimes:pdf', 'max:1024'],
            'avatar' => ['nullable', 'file', 'mimes:jpg,jpeg,png,webp', 'max:1024'],
        ];
    }
}
