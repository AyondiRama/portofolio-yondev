import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import { Home, User, FolderKanban, Award, BookOpen, Send } from 'lucide-react';
import { useMotionFactor } from './MotionPreference';
import { useI18n } from '@/lib/i18n';

interface DockItem {
    id: string;
    labelKey: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
}

const DOCK_ITEMS: DockItem[] = [
    { id: 'home', labelKey: 'nav.home', href: '/', icon: Home },
    { id: 'about', labelKey: 'nav.about', href: '/about', icon: User },
    { id: 'projects', labelKey: 'nav.projects', href: '/projects', icon: FolderKanban },
    { id: 'certificates', labelKey: 'nav.certificates', href: '/certificates', icon: Award },
    { id: 'blog', labelKey: 'nav.articles', href: '/blog', icon: BookOpen },
    { id: 'contact', labelKey: 'nav.contact', href: '/contact', icon: Send },
];

export function FloatingDock() {
    const { url } = usePage();
    const { t } = useI18n();
    const motionFactor = useMotionFactor();

    const isItemActive = (href: string) => {
        if (href === '/') return url === '/';
        return url === href || url.startsWith(`${href}/`) || url.startsWith(`${href}?`);
    };

    return (
        <nav
            aria-label={t('dock.aria')}
            className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 hidden sm:flex items-center gap-1.5 p-1.5 rounded-xl bg-white/95 dark:bg-[#111a15]/95 border border-[#d6c9b2] dark:border-[#27332b] shadow-lg"
        >
            {DOCK_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isItemActive(item.href);
                const label = t(item.labelKey);

                return (
                    <motion.div
                        key={item.id}
                        whileHover={motionFactor > 0 ? { y: -2 } : undefined}
                        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                    >
                        <Link
                            href={item.href}
                            aria-label={label}
                            aria-current={active ? 'page' : undefined}
                            title={label}
                            className={`h-11 px-3 rounded-lg inline-flex items-center gap-2 text-xs font-semibold transition-colors ${
                                active
                                    ? 'bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a]'
                                    : 'text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-[#f3ecdd] dark:hover:bg-[#18211b]'
                            }`}
                        >
                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="hidden xl:inline">{label}</span>
                        </Link>
                    </motion.div>
                );
            })}
        </nav>
    );
}
