<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveCertificateRequest extends FormRequest
{
    public function authorize(): bool
    {
        $permission = $this->isMethod('put') || $this->isMethod('patch')
            ? 'certificates.update'
            : 'certificates.create';

        return $this->user()?->can($permission) ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $certificate = $this->route('certificate');
        $certId = is_object($certificate) && method_exists($certificate, 'getKey')
            ? $certificate->getKey()
            : $certificate;

        return [
            'title' => ['required', 'string', 'max:255'],
            'issuer' => ['required', 'string', 'max:255'],
            'credential_id' => ['nullable', 'string', 'max:255'],
            'credential_url' => ['nullable', 'url:http,https', 'max:500'],
            'verification_code' => [
                'nullable',
                'string',
                'max:64',
                Rule::unique('certificates', 'verification_code')->ignore($certId),
            ],
            'issue_date' => ['required', 'date'],
            'expiration_date' => ['nullable', 'date', 'after:issue_date'],
            'does_not_expire' => ['boolean'],
            'status' => ['required', 'in:active,expired,revoked'],
            'revoked_reason' => ['nullable', 'string', 'max:500'],
            'private_file' => ['nullable', 'file', 'mimes:pdf', 'max:1024'],
        ];
    }
}
