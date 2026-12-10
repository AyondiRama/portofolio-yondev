<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Services\CertificateCredentialService;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GenerateCertificateCredentialRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('certificates.update') ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'holder_name' => ['required', 'string', 'max:255'],
            'placement' => [
                'required',
                'string',
                Rule::in([
                    CertificateCredentialService::PLACEMENT_FILENAME,
                    CertificateCredentialService::PLACEMENT_THUMBNAIL,
                    CertificateCredentialService::PLACEMENT_BOTH,
                ]),
            ],
        ];
    }
}
