import React from 'react';
import { Head, usePage } from '@inertiajs/react';
import { PageProps } from '@/types';

export interface SeoMetadata {
    title?: string;
    description?: string;
    canonical?: string;
    keywords?: string;
    author?: string;
    robots?: string;
    og?: {
        site_name?: string;
        title?: string;
        description?: string;
        url?: string;
        type?: string;
        image?: string;
    };
    twitter?: {
        card?: string;
        title?: string;
        description?: string;
        image?: string;
        creator?: string;
    };
    schemas?: Array<Record<string, unknown>>;
}

export interface SeoHeadProps {
    seo?: SeoMetadata;
    title?: string | null;
    description?: string | null;
    image?: string | null;
    canonical?: string | null;
    type?: 'website' | 'article';
    schemas?: Array<Record<string, unknown>>;
}

/**
 * Serializes JSON-LD so a value such as a project title containing `</script>`
 * cannot break out of the script element and execute as markup.
 */
function serializeJsonLd(schema: Record<string, unknown>): string {
    return JSON.stringify(schema)
        .replace(/</g, '\\u003c')
        .replace(/>/g, '\\u003e')
        .replace(/&/g, '\\u0026')
        .replace(/\u2028/g, '\\u2028')
        .replace(/\u2029/g, '\\u2029');
}

/**
 * Emits canonical URL, OpenGraph, Twitter Cards, and Schema.org JSON-LD metadata.
 */
export function SeoHead({
    seo,
    title: customTitle,
    description: customDesc,
    image: customImage,
    canonical: customCanonical,
    type = 'website',
    schemas: customSchemas,
}: SeoHeadProps) {
    const { settings } = usePage<PageProps>().props;

    const defaultTitle = 'Muhammad Ayondi Ramadhan | AYONDEV, Software Architect';
    const defaultDesc =
        settings?.meta_description ||
        'Portofolio Muhammad Ayondi Ramadhan (AYONDEV, dikenal juga sebagai Yondev), Full Stack Developer dan UI/UX Enthusiast untuk aplikasi web Laravel, React, dan sistem informasi.';
    // Link previews require an absolute URL; chat clients ignore relative paths.
    const defaultImage =
        typeof window === 'undefined'
            ? '/images/og-cover.jpg'
            : `${window.location.origin}/images/og-cover.jpg`;

    const pageTitle = customTitle || seo?.title || defaultTitle;
    const pageDescription = customDesc || seo?.description || defaultDesc;
    const pageImage = customImage || seo?.og?.image || defaultImage;
    const pageCanonical = customCanonical || seo?.canonical;
    const pageKeywords =
        seo?.keywords ||
        'Muhammad Ayondi Ramadhan, Ayondi, Ayondev, AYONDEV, Yondev, Ayondi Rama, Software Architect, Full Stack Developer, Laravel, React 19, TypeScript, PostgreSQL 17, Web Development';
    const pageRobots = seo?.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    const mergedSchemas = [...(seo?.schemas || []), ...(customSchemas || [])];

    return (
        <Head>
            <title>{pageTitle}</title>
            <meta head-key="description" name="description" content={pageDescription} />
            <meta head-key="keywords" name="keywords" content={pageKeywords} />
            <meta head-key="author" name="author" content={seo?.author || 'Muhammad Ayondi Ramadhan'} />
            <meta head-key="robots" name="robots" content={pageRobots} />
            <meta head-key="googlebot" name="googlebot" content={pageRobots} />

            {pageCanonical && <link head-key="canonical" rel="canonical" href={pageCanonical} />}

            <meta head-key="og:site_name" property="og:site_name" content={seo?.og?.site_name || 'AYONDEV Portofolio'} />
            <meta head-key="og:title" property="og:title" content={pageTitle} />
            <meta head-key="og:description" property="og:description" content={pageDescription} />
            <meta head-key="og:type" property="og:type" content={type || seo?.og?.type || 'website'} />
            {pageCanonical && <meta head-key="og:url" property="og:url" content={pageCanonical} />}
            <meta head-key="og:image" property="og:image" content={pageImage} />
            <meta head-key="og:image:secure_url" property="og:image:secure_url" content={pageImage} />
            <meta head-key="og:image:alt" property="og:image:alt" content={pageTitle} />

            <meta head-key="twitter:card" name="twitter:card" content={seo?.twitter?.card || 'summary_large_image'} />
            <meta head-key="twitter:title" name="twitter:title" content={pageTitle} />
            <meta head-key="twitter:description" name="twitter:description" content={pageDescription} />
            <meta head-key="twitter:image" name="twitter:image" content={pageImage} />
            <meta head-key="twitter:creator" name="twitter:creator" content={seo?.twitter?.creator || '@ayondev'} />

            {mergedSchemas.map((schema, index) => (
                <script
                    key={`schema-${index}`}
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: serializeJsonLd(schema) }}
                />
            ))}
        </Head>
    );
}
