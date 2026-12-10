<?php

declare(strict_types=1);

namespace App\Http\Requests\Admin;

use App\Services\SiteSettingsService;
use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAppearanceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can('settings.update') ?? false;
    }

    /**
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $sections = Rule::in(SiteSettingsService::HOME_SECTIONS);

        return [
            'motion_intensity' => ['required', Rule::in(['off', 'subtle', 'full'])],
            'enable_ambient_3d' => ['boolean'],
            'enable_section_3d' => ['boolean'],
            'hero_portrait_position' => ['required', Rule::in(['right', 'left', 'hidden'])],
            'section_order' => ['required', 'array', 'min:1'],
            'section_order.*' => ['string', $sections],
            'hidden_sections' => ['array'],
            'hidden_sections.*' => ['string', $sections],

            'content' => ['array'],
            'content.nav' => ['array'],
            'content.nav.sub_label' => ['nullable', 'string', 'max:60'],
            'content.nav.home' => ['nullable', 'string', 'max:40'],
            'content.nav.about' => ['nullable', 'string', 'max:40'],
            'content.nav.projects' => ['nullable', 'string', 'max:40'],
            'content.nav.certificates' => ['nullable', 'string', 'max:40'],
            'content.nav.articles' => ['nullable', 'string', 'max:40'],
            'content.nav.contact' => ['nullable', 'string', 'max:40'],
            'content.nav.cta_verify' => ['nullable', 'string', 'max:60'],
            'content.nav.login' => ['nullable', 'string', 'max:40'],
            'content.nav.dashboard' => ['nullable', 'string', 'max:40'],
            'content.nav.menu' => ['nullable', 'string', 'max:40'],

            'content.hero' => ['array'],
            'content.hero.badge' => ['nullable', 'string', 'max:40'],
            'content.hero.name' => ['nullable', 'string', 'max:120'],
            'content.hero.headline' => ['nullable', 'string', 'max:200'],
            'content.hero.bio_short' => ['nullable', 'string', 'max:500'],
            'content.hero.availability_text' => ['nullable', 'string', 'max:200'],
            'content.hero.cta_primary' => ['nullable', 'string', 'max:60'],
            'content.hero.cta_secondary' => ['nullable', 'string', 'max:60'],
            'content.hero.cta_about' => ['nullable', 'string', 'max:60'],
            'content.hero.cta_resume' => ['nullable', 'string', 'max:60'],
            'content.hero.social_github' => ['nullable', 'string', 'max:40'],
            'content.hero.social_linkedin' => ['nullable', 'string', 'max:40'],

            'content.expertise' => ['array'],
            'content.expertise.eyebrow' => ['nullable', 'string', 'max:80'],
            'content.expertise.heading' => ['nullable', 'string', 'max:200'],
            'content.expertise.description' => ['nullable', 'string', 'max:500'],
            'content.expertise.loading_text' => ['nullable', 'string', 'max:200'],
            'content.expertise.tech_labels' => ['array'],
            'content.expertise.tech_labels.*' => ['string', 'max:40'],
            'content.expertise.disciplines' => ['array'],
            'content.expertise.disciplines.*.title' => ['nullable', 'string', 'max:120'],
            'content.expertise.disciplines.*.description' => ['nullable', 'string', 'max:400'],

            'content.projects' => ['array'],
            'content.projects.eyebrow' => ['nullable', 'string', 'max:80'],
            'content.projects.heading' => ['nullable', 'string', 'max:200'],
            'content.projects.view_all' => ['nullable', 'string', 'max:60'],
            'content.projects.empty_state' => ['nullable', 'string', 'max:300'],
            'content.projects.cta_study' => ['nullable', 'string', 'max:60'],
            'content.projects.cta_demo' => ['nullable', 'string', 'max:60'],
            'content.projects.cta_detail' => ['nullable', 'string', 'max:60'],
            'content.projects.fallback_category' => ['nullable', 'string', 'max:80'],
            'content.projects.fallback_role' => ['nullable', 'string', 'max:80'],

            'content.credentials' => ['array'],
            'content.credentials.eyebrow' => ['nullable', 'string', 'max:80'],
            'content.credentials.heading' => ['nullable', 'string', 'max:200'],
            'content.credentials.description' => ['nullable', 'string', 'max:500'],
            'content.credentials.cta_verify' => ['nullable', 'string', 'max:60'],
            'content.credentials.cta_list' => ['nullable', 'string', 'max:60'],
            'content.credentials.empty_state' => ['nullable', 'string', 'max:300'],

            'content.articles' => ['array'],
            'content.articles.eyebrow' => ['nullable', 'string', 'max:80'],
            'content.articles.heading' => ['nullable', 'string', 'max:200'],
            'content.articles.view_all' => ['nullable', 'string', 'max:60'],
            'content.articles.read_label' => ['nullable', 'string', 'max:60'],
            'content.articles.reading_suffix' => ['nullable', 'string', 'max:40'],
            'content.articles.empty_state' => ['nullable', 'string', 'max:300'],

            'content.footer' => ['array'],
            'content.footer.description' => ['nullable', 'string', 'max:400'],
            'content.footer.link_about' => ['nullable', 'string', 'max:40'],
            'content.footer.link_projects' => ['nullable', 'string', 'max:40'],
            'content.footer.link_certificates' => ['nullable', 'string', 'max:40'],
            'content.footer.link_verify' => ['nullable', 'string', 'max:40'],
            'content.footer.link_articles' => ['nullable', 'string', 'max:40'],
            'content.footer.link_contact' => ['nullable', 'string', 'max:40'],
            'content.footer.copyright' => ['nullable', 'string', 'max:200'],

        ];
    }
}
