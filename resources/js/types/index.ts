export interface User {
    id: number;
    route_key?: string;
    name: string;
    email: string;
    is_active: boolean;
    created_at: string;
    roles?: Role[];
    permissions?: string[];
}

export interface Role {
    id: number;
    name: string;
    guard_name: string;
    permissions?: Permission[];
    users_count?: number;
}

export interface Permission {
    id: number;
    name: string;
    guard_name: string;
}

export interface UserProfile {
    id: number;
    user_id: number;
    user?: User;
    headline: string;
    bio_short: string | null;
    bio_full: string | null;
    avatar_path: string | null;
    resume_path: string | null;
    location: string | null;
    contact_email: string | null;
    phone: string | null;
    is_available_for_hire: boolean;
    years_of_experience: number;
    translations?: Record<string, Record<string, string>>;
    social_links?: SocialLink[];
    socialLinks?: SocialLink[];
}

export interface SocialLink {
    id: number;
    platform: string;
    url: string;
    icon_name: string;
    sort_order: number;
    is_visible: boolean;
}

export interface Education {
    id: number;
    route_key?: string;
    institution: string;
    degree: string;
    field_of_study: string;
    grade: string | null;
    start_date: string;
    end_date: string | null;
    is_current: boolean;
    description: string | null;
    sort_order: number;
    translations?: Record<string, Record<string, string>>;
}

export interface Experience {
    id: number;
    route_key?: string;
    experience_type: 'professional' | 'organization' | 'job_simulation';
    company_name: string;
    position: string;
    employment_type: 'full_time' | 'part_time' | 'contract' | 'freelance' | 'internship';
    location: string | null;
    is_remote: boolean;
    start_date: string;
    end_date: string | null;
    is_current: boolean;
    description: string | null;
    responsibilities: string | null;
    outcomes: string | null;
    technologies?: Technology[];
    sort_order: number;
    translations?: Record<string, Record<string, string>>;
}

export interface SkillCategory {
    id: number;
    name: string;
    slug: string;
    sort_order: number;
    skills?: Skill[];
    translations?: Record<string, Record<string, string>>;
}

export interface Skill {
    id: number;
    category_id: number;
    name: string;
    proficiency_percent: number;
    icon_name: string | null;
    is_featured: boolean;
    sort_order: number;
    translations?: Record<string, Record<string, string>>;
}

export interface Achievement {
    id: number;
    title: string;
    issuer: string;
    date: string;
    description: string | null;
    certificate_url: string | null;
    translations?: Record<string, Record<string, string>>;
}

export interface Category {
    id: number;
    name: string;
    slug: string;
    type: 'project' | 'article' | 'general';
    description: string | null;
    projects_count?: number;
    articles_count?: number;
    translations?: Record<string, Record<string, string>>;
}

export interface Technology {
    id: number;
    name: string;
    slug: string;
    icon_path: string | null;
    website_url: string | null;
    translations?: Record<string, Record<string, string>>;
}

export interface ProjectMedia {
    id: number;
    project_id: number;
    media_path: string;
    caption: string | null;
    alt_text: string | null;
    sort_order: number;
    translations?: Record<string, Record<string, string>>;
}

export interface ProjectLink {
    id: number;
    project_id: number;
    label: string;
    url: string;
    type: 'demo' | 'repo' | 'docs' | 'other';
    translations?: Record<string, Record<string, string>>;
}

export interface Project {
    id: number;
    route_key?: string;
    category_id: number | null;
    category?: Category;
    title: string;
    slug: string;
    short_description: string;
    description: string;
    role: string | null;
    status: 'draft' | 'published' | 'archived';
    visibility: 'public' | 'private' | 'unlisted';
    start_date: string | null;
    end_date: string | null;
    is_featured: boolean;
    sort_order: number;
    cover_image_path: string | null;
    demo_url: string | null;
    repository_url: string | null;
    published_at: string | null;
    created_at: string;
    technologies?: Technology[];
    media?: ProjectMedia[];
    links?: ProjectLink[];
    translations?: Record<string, Record<string, string>>;
}

export type CredentialPlacement = 'filename' | 'thumbnail' | 'both';

export interface GeneratedCredential {
    code: string;
    secret: string;
    fingerprint: string;
    placement: CredentialPlacement;
    locked_file_path: string | null;
    thumbnail_path: string | null;
}

export interface Certificate {
    id: number;
    route_key?: string;
    title: string;
    issuer: string;
    holder_name: string | null;
    credential_id: string | null;
    credential_url: string | null;
    app_credential_code: string | null;
    app_credential_fingerprint: string | null;
    app_credential_placement: CredentialPlacement | null;
    app_credential_generated_at: string | null;
    locked_file_path: string | null;
    credential_thumbnail_path: string | null;
    has_locked_archive: boolean;
    credential_thumbnail_url: string | null;
    verification_code: string;
    issue_date: string;
    expiration_date: string | null;
    does_not_expire: boolean;
    status: 'active' | 'expired' | 'revoked';
    revoked_reason: string | null;
    is_featured: boolean;
    sort_order: number;
    private_file_path: string;
    public_preview_path: string | null;
    qr_code_path: string | null;
    created_at: string;
    translations?: Record<string, Record<string, string>>;
}

export interface Tag {
    id: number;
    name: string;
    slug: string;
    translations?: Record<string, Record<string, string>>;
}

export interface Article {
    id: number;
    route_key?: string;
    author_id: number;
    author?: User;
    category_id?: number | null;
    category?: Category;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string;
    featured_image_path: string | null;
    status: 'draft' | 'published' | 'scheduled' | 'archived';
    reading_time_minutes: number;
    view_count: number;
    published_at: string | null;
    created_at: string;
    tags?: Tag[];
    translations?: Record<string, Record<string, string>>;
}

export interface MediaFolder {
    id: number;
    parent_id: number | null;
    name: string;
}

export interface MediaFile {
    id: number;
    folder_id: number | null;
    original_name: string;
    storage_name: string;
    disk: string;
    mime_type: string;
    size_bytes: number;
    width: number | null;
    height: number | null;
    alt_text: string | null;
    url: string;
    created_at: string;
}

export interface GitHubRepo {
    id: number;
    github_repo_id: number;
    project_id: number | null;
    name: string;
    full_name: string;
    html_url: string;
    description: string | null;
    language: string | null;
    stars_count: number;
    forks_count: number;
    synced_at: string;
}

export interface AuditLog {
    id: number;
    user_id: number | null;
    user?: User;
    event: string;
    auditable_type: string;
    auditable_id: number;
    old_values: Record<string, unknown> | null;
    new_values: Record<string, unknown> | null;
    ip_address: string | null;
    user_agent: string | null;
    created_at: string;
}

export interface LoginHistory {
    id: number;
    user_id: number | null;
    email: string;
    ip_address: string | null;
    user_agent: string | null;
    status: 'successful' | 'failed' | 'blocked_throttle';
    attempted_at: string;
}

export type MotionIntensity = 'off' | 'subtle' | 'full';
export type HomeSectionKey = 'hero' | 'expertise' | 'projects' | 'credentials' | 'articles';
export type HeroPortraitPosition = 'right' | 'left' | 'hidden';

export interface AppearanceNavContent {
    sub_label: string;
    home: string;
    about: string;
    projects: string;
    certificates: string;
    articles: string;
    contact: string;
    cta_verify: string;
    login: string;
    dashboard: string;
    menu: string;
}

export interface AppearanceHeroContent {
    badge: string;
    name: string;
    headline: string;
    bio_short: string;
    availability_text: string;
    cta_primary: string;
    cta_secondary: string;
    cta_about: string;
    cta_resume: string;
    social_github: string;
    social_linkedin: string;
}

export interface AppearanceDiscipline {
    title: string;
    description: string;
}

export interface AppearanceExpertiseContent {
    eyebrow: string;
    heading: string;
    description: string;
    loading_text: string;
    tech_labels: string[];
    disciplines: AppearanceDiscipline[];
}

export interface AppearanceProjectsContent {
    eyebrow: string;
    heading: string;
    view_all: string;
    empty_state: string;
    cta_study: string;
    cta_demo: string;
    cta_detail: string;
    fallback_category: string;
    fallback_role: string;
}

export interface AppearanceCredentialsContent {
    eyebrow: string;
    heading: string;
    description: string;
    cta_verify: string;
    cta_list: string;
    empty_state: string;
}

export interface AppearanceArticlesContent {
    eyebrow: string;
    heading: string;
    view_all: string;
    read_label: string;
    reading_suffix: string;
    empty_state: string;
}

export interface AppearanceFooterContent {
    description: string;
    link_about: string;
    link_projects: string;
    link_certificates: string;
    link_verify: string;
    link_articles: string;
    link_contact: string;
    copyright: string;
}

export interface SiteContent {
    nav: AppearanceNavContent;
    hero: AppearanceHeroContent;
    expertise: AppearanceExpertiseContent;
    projects: AppearanceProjectsContent;
    credentials: AppearanceCredentialsContent;
    articles: AppearanceArticlesContent;
    footer: AppearanceFooterContent;
}

export interface SiteAppearance {
    motion_intensity: MotionIntensity;
    enable_ambient_3d: boolean;
    enable_section_3d: boolean;
    hero_portrait_position: HeroPortraitPosition;
    section_order: HomeSectionKey[];
    hidden_sections: HomeSectionKey[];
    content: SiteContent;
    translations?: {
        en?: {
            content?: Partial<SiteContent>;
        };
    };
}

export interface SiteSettings {
    site_name: string;
    site_headline: string;
    contact_email: string;
    maintenance_mode: boolean;
    allow_public_registration: boolean;
    meta_title: string;
    meta_description: string;
    appearance?: SiteAppearance;
}

// Visual Customizer Types
export type AccentPreset = 'cobalt' | 'emerald' | 'amber' | 'teal';
export type MotionLevel = 'subtle' | 'standard' | 'cinematic';
export type BorderRadiusPreset = 'sharp' | 'studio' | 'soft';

export interface ThemeConfig {
    accent_preset: AccentPreset;
    enable_3d: boolean;
    enable_3d_mobile: boolean;
    bloom_intensity: number;
    motion_level: MotionLevel;
    smooth_scroll: boolean;
    border_radius: BorderRadiusPreset;
}

export interface SectionConfig {
    id: string;
    label: string;
    layout: string;
    columns: number;
    visible: boolean;
}

export interface LayoutOption {
    id: string;
    en: string;
}

export interface SectionSchema {
    layouts: Record<string, LayoutOption>;
    columns: number[];
    supports_3d: boolean;
}

export interface PageCustomization {
    is_customized: boolean;
    sections: SectionConfig[];
    content: Record<string, unknown>;
    theme_config: Partial<ThemeConfig>;
}

export type SiteCustomizations = Record<string, PageCustomization>;

export type PageProps<T = Record<string, unknown>> = {
    auth?: {
        user: User | null;
    };
    flash?: {
        success?: string;
        error?: string;
        warning?: string;
        info?: string;
    };
    errors?: Record<string, string>;
    settings?: SiteSettings;
    customizations?: SiteCustomizations;
    canCustomize?: boolean;
    [key: string]: unknown;
} & T;
