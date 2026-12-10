import React, { useEffect, useRef } from 'react';
import { IdentityProfileData } from '@/types/identity';
import { useI18n } from '@/lib/i18n';
import { useMotionFactor } from '@/components/motion';

interface DigitalIdentityCardProps {
    profile: IdentityProfileData;
    className?: string;
}

export function DigitalIdentityCard({ profile, className = '' }: DigitalIdentityCardProps) {
    const { t } = useI18n();
    const motionFactor = useMotionFactor();
    const sceneRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const frameRef = useRef<number | null>(null);
    const isAvailable = profile.isAvailableForHire ?? true;

    useEffect(() => {
        return () => {
            if (frameRef.current !== null) {
                cancelAnimationFrame(frameRef.current);
            }
        };
    }, []);

    const resetCard = () => {
        const card = cardRef.current;

        if (!card) {
            return;
        }

        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (motionFactor <= 0 || event.pointerType === 'touch') {
            return;
        }

        const scene = sceneRef.current;
        const card = cardRef.current;

        if (!scene || !card) {
            return;
        }

        const bounds = scene.getBoundingClientRect();
        const pointerX = (event.clientX - bounds.left) / bounds.width;
        const pointerY = (event.clientY - bounds.top) / bounds.height;
        const strength = Math.min(1, motionFactor);

        if (frameRef.current !== null) {
            cancelAnimationFrame(frameRef.current);
        }

        frameRef.current = requestAnimationFrame(() => {
            card.style.setProperty('--rx', `${((0.5 - pointerY) * 8 * strength).toFixed(2)}deg`);
            card.style.setProperty('--ry', `${((pointerX - 0.5) * 12 * strength).toFixed(2)}deg`);
            card.style.setProperty('--mx', `${(pointerX * 100).toFixed(2)}%`);
            card.style.setProperty('--my', `${(pointerY * 100).toFixed(2)}%`);
        });
    };

    return (
        <div
            ref={sceneRef}
            className={`id-card-scene ${className}`}
            role="group"
            aria-label={t('public.home.identityCard.cardAria', { name: profile.name })}
            onPointerMove={handlePointerMove}
            onPointerLeave={resetCard}
        >
            <div ref={cardRef} className="id-card">
                <div className="id-card-surface">
                    <span className="id-card-watermark" aria-hidden="true">
                        A
                    </span>
                    <span className="id-card-sheen" aria-hidden="true" />

                    <div className="id-card-body">
                        <div className="id-card-header">
                            <p className="id-card-brand">{profile.brand}</p>
                            <p className="id-card-kicker">{t('public.home.identityCard.cardLabel')}</p>
                        </div>

                        <div className="id-card-person">
                            <div className="id-card-photo">
                                <img
                                    src={profile.imageSrc}
                                    alt=""
                                    width={64}
                                    height={78}
                                    loading="eager"
                                    decoding="async"
                                />
                            </div>
                            <div className="id-card-person__text">
                                <p className="id-card-name">{profile.name}</p>
                                <p className="id-card-role">{profile.title}</p>
                            </div>
                        </div>

                        <div className="id-card-meta">
                            <div className="id-card-meta__cell">
                                <p className="id-card-meta__label">
                                    {t('public.home.identityCard.location')}
                                </p>
                                <p className="id-card-meta__value">{profile.location || 'Indonesia'}</p>
                            </div>
                            <div className="id-card-meta__cell">
                                <p className="id-card-meta__label">
                                    {t('public.home.identityCard.status')}
                                </p>
                                <p className="id-card-meta__value id-card-status">
                                    <span
                                        className="id-card-status__dot"
                                        style={{ backgroundColor: isAvailable ? '#4F6B52' : '#8A6A2F' }}
                                        aria-hidden="true"
                                    />
                                    <span className="id-card-status__text">
                                        {isAvailable
                                            ? t('public.home.identityCard.available')
                                            : t('public.home.identityCard.focused')}
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div className="id-card-footer">
                            <span className="id-card-footer__label">
                                {t('public.home.identityCard.credential')}
                            </span>
                            <span className="id-card-footer__mail">{profile.contactEmail}</span>
                        </div>
                    </div>
                </div>

                <div className="id-card-seal" aria-hidden="true">
                    <span>A</span>
                </div>
            </div>

            {motionFactor > 0 ? (
                <p className="id-card-hint">
                    <span className="id-card-hint__rule" aria-hidden="true" />
                    {t('public.home.identityCard.tiltHint')}
                </p>
            ) : null}
        </div>
    );
}
