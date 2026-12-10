import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { Article } from '@/types';
import { SeoHead, SeoMetadata } from '@/components/seo/SeoHead';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ArrowLeft, Calendar, Clock, Share2, Check, Tag, User } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface BlogShowProps {
    article: Article;
    relatedArticles?: Article[];
    seo?: SeoMetadata;
}

export default function BlogShow({ article, seo }: BlogShowProps) {
    const [copied, setCopied] = useState(false);
    const { t } = useI18n();

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: article.title,
                    url: window.location.href,
                });
                return;
            } catch {
                // Fall back to clipboard copy if native share is dismissed
            }
        }

        if (navigator.clipboard) {
            await navigator.clipboard.writeText(window.location.href);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        }
    };

    return (
        <PublicLayout>
            <SeoHead
                seo={seo}
                title={`${article.title} | AYONDEV`}
                description={article.excerpt ?? undefined}
                type="article"
            />

            <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
                <div>
                    <Link href="/blog">
                        <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
                            {t('public.blog.show.backToArticles')}
                        </Button>
                    </Link>
                </div>

                <header className="space-y-4">
                    {article.category && (
                        <Badge variant="info" size="sm">{article.category.name}</Badge>
                    )}

                    <h1 className="text-3xl sm:text-5xl font-extrabold text-[#171712] dark:text-white tracking-tight leading-tight">
                        {article.title}
                    </h1>

                    <div className="flex flex-wrap items-center gap-4 py-3 border-y border-[#d6c9b2] dark:border-[#27332b] text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                        <div className="flex items-center gap-1.5">
                            <User className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                            <span>
                                {t('public.blog.show.author')}{' '}
                                <strong className="text-[#171712] dark:text-white">
                                    {article.author?.name || t('public.home.profileFallback.name')}
                                </strong>
                            </span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Calendar className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                            <span>{formatDate(article.published_at || article.created_at)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-[#7a5d29] dark:text-[#d6bc80]" aria-hidden="true" />
                            <span>{article.reading_time_minutes} {t('public.blog.show.minutesRead')}</span>
                        </div>

                        <button
                            type="button"
                            onClick={handleShare}
                            className="sm:ml-auto min-h-[44px] px-3 rounded-lg inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-[#7a5d29] dark:text-[#d6bc80] hover:bg-[#eae1cf] dark:hover:bg-[#18211b] transition-colors"
                        >
                            {copied ? (
                                <>
                                    <Check className="h-3.5 w-3.5 text-[#065F46] dark:text-[#34D399]" aria-hidden="true" />
                                    <span>{t('public.blog.show.linkCopied')}</span>
                                </>
                            ) : (
                                <>
                                    <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                                    <span>{t('public.blog.show.share')}</span>
                                </>
                            )}
                        </button>
                    </div>
                </header>

                {article.featured_image_path && (
                    <div className="rounded-2xl overflow-hidden border border-[#d6c9b2] dark:border-[#27332b] bg-[#eae1cf] dark:bg-[#111a15]">
                        <img
                            src={article.featured_image_path}
                            alt={article.title}
                            width={1200}
                            height={640}
                            className="w-full max-h-[460px] object-cover"
                        />
                    </div>
                )}

                <div className="text-base text-[#171712] dark:text-[#e8dfce] leading-relaxed whitespace-pre-line space-y-4">
                    {article.content}
                </div>

                {article.tags && article.tags.length > 0 && (
                    <footer className="pt-6 border-t border-[#d6c9b2] dark:border-[#27332b] flex flex-wrap items-center gap-2">
                        <span className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b] mr-2 flex items-center gap-1">
                            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t('public.blog.show.topic')}</span>
                        </span>
                        {article.tags.map((t) => (
                            <Link
                                key={t.id}
                                href={`/blog?tag=${t.slug}`}
                                className="min-h-[44px] inline-flex items-center px-3 rounded-lg bg-[#eae1cf] dark:bg-[#18211b] border border-[#d6c9b2] dark:border-[#27332b] text-xs font-mono text-[#171712] dark:text-[#d8cfbe] hover:border-[#8a6a2f] dark:hover:border-[#d6bc80] transition-colors"
                            >
                                #{t.name}
                            </Link>
                        ))}
                    </footer>
                )}
            </article>
        </PublicLayout>
    );
}
