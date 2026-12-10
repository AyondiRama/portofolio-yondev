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
        'Portofolio Muhammad Ayondi Ramadhan (AYONDEV), Full Stack Developer dan UI/UX Enthusiast untuk aplikasi web Laravel, React, dan sistem informasi.';
    const defaultImage = '/icons/icon-512x512.png';

    const pageTitle = customTitle || seo?.title || defaultTitle;
    const pageDescription = customDesc || seo?.description || defaultDesc;
    const pageImage = customImage || seo?.og?.image || defaultImage;
    const pageCanonical = customCanonical || seo?.canonical;
    const pageKeywords =
        seo?.keywords ||
        'Muhammad Ayondi Ramadhan, AYONDEV, Software Architect, Modular Monolith, Laravel 13, React 19, TypeScript, PostgreSQL 17, Web Development';
    const pageRobots = seo?.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    const mergedSchemas = [...(seo?.schemas || []), ...(customSchemas || [])];

    return (
        <Head>
            <title>{pageTitle}</title>
            <meta name="description" content={pageDescription} />
            <meta name="keywords" content={pageKeywords} />
            <meta name="author" content={seo?.author || 'Muhammad Ayondi Ramadhan'} />
            <meta name="robots" content={pageRobots} />
            <meta name="googlebot" content={pageRobots} />

            {pageCanonical && <link rel="canonical" href={pageCanonical} />}

            <meta property="og:site_name" content={seo?.og?.site_name || 'AYONDEV Portofolio'} />
            <meta property="og:title" content={pageTitle} />
            <meta property="og:description" content={pageDescription} />
            <meta property="og:type" content={type || seo?.og?.type || 'website'} />
            {pageCanonical && <meta property="og:url" content={pageCanonical} />}
            <meta property="og:image" content={pageImage} />
            <meta property="og:image:alt" content={pageTitle} />

            <meta name="twitter:card" content={seo?.twitter?.card || 'summary_large_image'} />
            <meta name="twitter:title" content={pageTitle} />
            <meta name="twitter:description" content={pageDescription} />
            <meta name="twitter:image" content={pageImage} />
            <meta name="twitter:creator" content={seo?.twitter?.creator || '@ayondev'} />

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
