<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class StoreMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('media.upload') ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'file' => ['required', 'file', 'max:20480', 'mimes:webp,png,jpg,jpeg,pdf,docx,xlsx,pptx,txt,csv'],
            'alt_text' => ['nullable', 'string', 'max:255'],
            'category' => ['sometimes', 'required', 'string', 'in:image,certificate,document,project,other'],
        ];
    }
}
