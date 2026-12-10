import React, { useState } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Experience, Education } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { EmptyState } from '@/components/ui/EmptyState';
import { Briefcase, Building2, GraduationCap, Laptop, Plus, Edit2, Trash2 } from 'lucide-react';
import { formatMonthYear } from '@/lib/utils';
import { useI18n } from '@/lib/i18n';

interface CareerProps {
    experiences?: Experience[];
    educations?: Education[];
}

type CareerTab = 'experiences' | 'organizations' | 'job_simulations' | 'educations';

export default function CareerIndex({ experiences = [], educations = [] }: CareerProps) {
    const { t } = useI18n();
    const [tab, setTab] = useState<CareerTab>('experiences');
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [editingExperience, setEditingExperience] = useState<Experience | null>(null);
    const [editingEducation, setEditingEducation] = useState<Education | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<{ type: CareerTab; routeKey: string; name: string } | null>(null);
    const professionalExperiences = experiences.filter((experience) => experience.experience_type === 'professional');
    const organizationExperiences = experiences.filter((experience) => experience.experience_type === 'organization');
    const jobSimulationExperiences = experiences.filter((experience) => experience.experience_type === 'job_simulation');
    const experiencesByTab: Record<'experiences' | 'organizations' | 'job_simulations', Experience[]> = {
        experiences: professionalExperiences,
        organizations: organizationExperiences,
        job_simulations: jobSimulationExperiences,
    };
    const isEducationTab = tab === 'educations';
    const visibleExperiences = isEducationTab ? [] : experiencesByTab[tab];

    const expForm = useForm({
        experience_type: 'professional',
        company_name: '',
        position: '',
        employment_type: 'full_time',
        location: '',
        is_remote: false,
        start_date: '',
        end_date: '',
        is_current: false,
        description: '',
        responsibilities: '',
        outcomes: '',
    });

    const eduForm = useForm({
        institution: '',
        degree: '',
        field_of_study: '',
        grade: '',
        start_date: '',
        end_date: '',
        is_current: false,
        description: '',
    });

    const experienceTypeByTab: Record<'experiences' | 'organizations' | 'job_simulations', Experience['experience_type']> = {
        experiences: 'professional',
        organizations: 'organization',
        job_simulations: 'job_simulation',
    };

    const openCreate = () => {
        if (tab !== 'educations') {
            expForm.reset();
            expForm.setData('experience_type', experienceTypeByTab[tab]);
            expForm.clearErrors();
        } else {
            eduForm.reset();
            eduForm.clearErrors();
        }
        setIsCreateOpen(true);
    };

    const openEditExperience = (exp: Experience) => {
        expForm.clearErrors();
        expForm.setData({
            experience_type: exp.experience_type,
            company_name: exp.company_name,
            position: exp.position,
            employment_type: exp.employment_type,
            location: exp.location || '',
            is_remote: exp.is_remote,
            start_date: exp.start_date ? String(exp.start_date).substring(0, 10) : '',
            end_date: exp.end_date ? String(exp.end_date).substring(0, 10) : '',
            is_current: exp.is_current,
            description: exp.description || '',
            responsibilities: exp.responsibilities || '',
            outcomes: exp.outcomes || '',
        });
        setEditingExperience(exp);
    };

    const openEditEducation = (edu: Education) => {
        eduForm.clearErrors();
        eduForm.setData({
            institution: edu.institution,
            degree: edu.degree,
            field_of_study: edu.field_of_study,
            grade: edu.grade || '',
            start_date: edu.start_date ? String(edu.start_date).substring(0, 10) : '',
            end_date: edu.end_date ? String(edu.end_date).substring(0, 10) : '',
            is_current: edu.is_current,
            description: edu.description || '',
        });
        setEditingEducation(edu);
    };

    const handleCreateSubmit = () => {
        if (tab !== 'educations') {
            expForm.post('/admin/career/experiences', {
                onSuccess: () => {
                    setIsCreateOpen(false);
                    expForm.reset();
                },
            });
        } else {
            eduForm.post('/admin/career/educations', {
                onSuccess: () => {
                    setIsCreateOpen(false);
                    eduForm.reset();
                },
            });
        }
    };

    const handleEditExperience = () => {
        if (!editingExperience) return;
        expForm.put(`/admin/career/experiences/${editingExperience.route_key}`, {
            onSuccess: () => {
                setEditingExperience(null);
                expForm.reset();
            },
        });
    };

    const handleEditEducation = () => {
        if (!editingEducation) return;
        eduForm.put(`/admin/career/educations/${editingEducation.route_key}`, {
            onSuccess: () => {
                setEditingEducation(null);
                eduForm.reset();
            },
        });
    };

    const handleDelete = () => {
        if (!deleteTarget) return;
        const url = deleteTarget.type === 'educations'
            ? `/admin/career/educations/${deleteTarget.routeKey}`
            : `/admin/career/experiences/${deleteTarget.routeKey}`;
        router.delete(url, {
            onSuccess: () => setDeleteTarget(null),
        });
    };

    const renderExperienceFields = (prefix: string) => (
        <div className="space-y-3">
            <Input
                label={t('admin.career.fieldCompany')}
                value={expForm.data.company_name}
                onChange={(e) => expForm.setData('company_name', e.target.value)}
                error={expForm.errors.company_name}
                required
            />
            <Input
                label={t('admin.career.fieldPosition')}
                value={expForm.data.position}
                onChange={(e) => expForm.setData('position', e.target.value)}
                error={expForm.errors.position}
                required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {expForm.data.experience_type === 'professional' && (
                    <div className="space-y-1.5">
                        <label
                            htmlFor={`${prefix}-employment-type`}
                            className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                        >
                            {t('admin.career.fieldEmploymentType')}
                        </label>
                        <select
                            id={`${prefix}-employment-type`}
                            value={expForm.data.employment_type}
                            onChange={(e) => expForm.setData('employment_type', e.target.value)}
                            className="block w-full min-h-[44px] rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm px-3"
                        >
                            <option value="full_time">{t('admin.career.employmentFullTime')}</option>
                            <option value="part_time">{t('admin.career.employmentPartTime')}</option>
                            <option value="contract">{t('admin.career.employmentContract')}</option>
                            <option value="freelance">{t('admin.career.employmentFreelance')}</option>
                            <option value="internship">{t('admin.career.employmentInternship')}</option>
                        </select>
                    </div>
                )}
                <Input
                    label={t('admin.career.fieldLocation')}
                    value={expForm.data.location}
                    onChange={(e) => expForm.setData('location', e.target.value)}
                    error={expForm.errors.location}
                />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                    label={t('admin.career.fieldStartDate')}
                    type="date"
                    value={expForm.data.start_date}
                    onChange={(e) => expForm.setData('start_date', e.target.value)}
                    error={expForm.errors.start_date}
                    required
                />
                <Input
                    label={t('admin.career.fieldEndDate')}
                    type="date"
                    value={expForm.data.end_date}
                    onChange={(e) => expForm.setData('end_date', e.target.value)}
                    error={expForm.errors.end_date}
                    disabled={expForm.data.is_current}
                />
            </div>
            <div className="flex flex-wrap gap-4 pt-1">
                <label className="min-h-[40px] inline-flex items-center gap-2 text-xs text-[#171712] dark:text-[#e8dfce]">
                    <input
                        type="checkbox"
                        checked={expForm.data.is_current}
                        onChange={(e) => expForm.setData('is_current', e.target.checked)}
                        className="h-4 w-4 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f]"
                    />
                    <span>{t('admin.career.fieldIsCurrent')}</span>
                </label>
                {expForm.data.experience_type === 'professional' && (
                    <label className="min-h-[40px] inline-flex items-center gap-2 text-xs text-[#171712] dark:text-[#e8dfce]">
                        <input
                            type="checkbox"
                            checked={expForm.data.is_remote}
                            onChange={(e) => expForm.setData('is_remote', e.target.checked)}
                            className="h-4 w-4 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f]"
                        />
                        <span>{t('admin.career.fieldIsRemote')}</span>
                    </label>
                )}
            </div>
            <div className="space-y-1.5">
                <label
                    htmlFor={`${prefix}-exp-desc`}
                    className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                >
                    {expForm.data.experience_type === 'organization'
                        ? t('admin.career.fieldOrganizationSummary')
                        : expForm.data.experience_type === 'job_simulation'
                            ? t('admin.career.fieldJobSimulationSummary')
                            : t('admin.career.fieldExperienceDescription')}
                </label>
                <textarea
                    id={`${prefix}-exp-desc`}
                    rows={3}
                    value={expForm.data.description}
                    onChange={(e) => expForm.setData('description', e.target.value)}
                    className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm p-2.5"
                />
            </div>
            {(expForm.data.experience_type === 'organization' || expForm.data.experience_type === 'job_simulation') && (
                <>
                    <div className="space-y-1.5">
                        <label
                            htmlFor={`${prefix}-exp-responsibilities`}
                            className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                        >
                            {t('admin.career.fieldResponsibilities')}
                        </label>
                        <textarea
                            id={`${prefix}-exp-responsibilities`}
                            rows={3}
                            value={expForm.data.responsibilities}
                            onChange={(e) => expForm.setData('responsibilities', e.target.value)}
                            className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm p-2.5"
                        />
                    </div>
                    <div className="space-y-1.5">
                        <label
                            htmlFor={`${prefix}-exp-outcomes`}
                            className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                        >
                            {t('admin.career.fieldOutcomes')}
                        </label>
                        <textarea
                            id={`${prefix}-exp-outcomes`}
                            rows={3}
                            value={expForm.data.outcomes}
                            onChange={(e) => expForm.setData('outcomes', e.target.value)}
                            className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm p-2.5"
                        />
                    </div>
                </>
            )}
        </div>
    );

    const renderEducationFields = (prefix: string) => (
        <div className="space-y-3">
            <Input
                label={t('admin.career.fieldInstitution')}
                value={eduForm.data.institution}
                onChange={(e) => eduForm.setData('institution', e.target.value)}
                error={eduForm.errors.institution}
                required
            />
            <Input
                label={t('admin.career.fieldDegree')}
                value={eduForm.data.degree}
                onChange={(e) => eduForm.setData('degree', e.target.value)}
                error={eduForm.errors.degree}
                required
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                    label={t('admin.career.fieldOfStudy')}
                    value={eduForm.data.field_of_study}
                    onChange={(e) => eduForm.setData('field_of_study', e.target.value)}
                    error={eduForm.errors.field_of_study}
                    required
                />
                <Input
                    label={t('admin.career.fieldGrade')}
                    value={eduForm.data.grade}
                    onChange={(e) => eduForm.setData('grade', e.target.value)}
                    error={eduForm.errors.grade}
                />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Input
                    label={t('admin.career.fieldStartDate')}
                    type="date"
                    value={eduForm.data.start_date}
                    onChange={(e) => eduForm.setData('start_date', e.target.value)}
                    error={eduForm.errors.start_date}
                    required
                />
                <Input
                    label={t('admin.career.fieldEndDate')}
                    type="date"
                    value={eduForm.data.end_date}
                    onChange={(e) => eduForm.setData('end_date', e.target.value)}
                    error={eduForm.errors.end_date}
                    disabled={eduForm.data.is_current}
                />
            </div>
            <label className="min-h-[40px] inline-flex items-center gap-2 text-xs text-[#171712] dark:text-[#e8dfce]">
                <input
                    type="checkbox"
                    checked={eduForm.data.is_current}
                    onChange={(e) => eduForm.setData('is_current', e.target.checked)}
                    className="h-4 w-4 rounded border-[#6c675b] dark:border-[#7a7467] text-[#7a5d29] dark:text-[#a8853f]"
                />
                <span>{t('admin.career.fieldIsCurrentEducation')}</span>
            </label>
            <div className="space-y-1.5">
                <label
                    htmlFor={`${prefix}-edu-desc`}
                    className="block text-xs font-semibold text-[#171712] dark:text-[#e8dfce]"
                >
                    {t('admin.career.fieldEducationDescription')}
                </label>
                <textarea
                    id={`${prefix}-edu-desc`}
                    rows={3}
                    value={eduForm.data.description}
                    onChange={(e) => eduForm.setData('description', e.target.value)}
                    className="w-full rounded-lg border border-[#6c675b] dark:border-[#7a7467] bg-white dark:bg-[#111a15] text-[#171712] dark:text-[#f3ecdd] text-sm p-2.5"
                />
            </div>
        </div>
    );

    const createLabelByTab: Record<CareerTab, string> = {
        experiences: t('admin.career.addExperience'),
        organizations: t('admin.career.addOrganization'),
        job_simulations: t('admin.career.addJobSimulation'),
        educations: t('admin.career.addEducation'),
    };
    const createModalTitleByTab: Record<CareerTab, string> = {
        experiences: t('admin.career.createExperienceTitle'),
        organizations: t('admin.career.createOrganizationTitle'),
        job_simulations: t('admin.career.createJobSimulationTitle'),
        educations: t('admin.career.createEducationTitle'),
    };
    const editModalTitleByType: Record<Experience['experience_type'], string> = {
        professional: t('admin.career.editExperienceTitle'),
        organization: t('admin.career.editOrganizationTitle'),
        job_simulation: t('admin.career.editJobSimulationTitle'),
    };

    return (
        <AdminLayout
            title={t('admin.career.title')}
            description={t('admin.career.description')}
            actions={
                <Button
                    size="sm"
                    onClick={openCreate}
                    leftIcon={<Plus className="h-4 w-4" />}
                >
                    {createLabelByTab[tab]}
                </Button>
            }
        >
            <Head title={t('admin.career.headTitle')} />

            <div className="space-y-6">
                <div
                    role="tablist"
                    aria-label={t('admin.career.tabsAria')}
                    className="flex flex-wrap gap-2 border-b border-[#d6c9b2] dark:border-[#27332b] pb-3"
                >
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'experiences'}
                        onClick={() => setTab('experiences')}
                        className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold transition-colors ${
                            tab === 'experiences'
                                ? 'bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a]'
                                : 'text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-white dark:hover:bg-[#18211b]'
                        }`}
                    >
                        {t('admin.career.tabExperiences', { count: professionalExperiences.length })}
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'organizations'}
                        onClick={() => setTab('organizations')}
                        className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold transition-colors ${
                            tab === 'organizations'
                                ? 'bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a]'
                                : 'text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-white dark:hover:bg-[#18211b]'
                        }`}
                    >
                        {t('admin.career.tabOrganizations', { count: organizationExperiences.length })}
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'job_simulations'}
                        onClick={() => setTab('job_simulations')}
                        className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold transition-colors ${
                            tab === 'job_simulations'
                                ? 'bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a]'
                                : 'text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-white dark:hover:bg-[#18211b]'
                        }`}
                    >
                        {t('admin.career.tabJobSimulations', { count: jobSimulationExperiences.length })}
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={tab === 'educations'}
                        onClick={() => setTab('educations')}
                        className={`min-h-[44px] px-4 rounded-lg text-sm font-semibold transition-colors ${
                            tab === 'educations'
                                ? 'bg-[#8a6a2f] text-white dark:bg-[#a8853f] dark:text-[#14100a]'
                                : 'text-[#5c574b] hover:text-[#171712] hover:bg-[#eae1cf] dark:text-[#a79e8b] dark:hover:text-white dark:hover:bg-[#18211b]'
                        }`}
                    >
                        {t('admin.career.tabEducations', { count: educations.length })}
                    </button>
                </div>

                <div role="tabpanel" className="space-y-3">
                    {!isEducationTab ? (
                        visibleExperiences.length === 0 ? (
                            <EmptyState
                                icon={tab === 'organizations'
                                    ? <Building2 className="h-8 w-8" />
                                    : tab === 'job_simulations'
                                        ? <Laptop className="h-8 w-8" />
                                        : <Briefcase className="h-8 w-8" />}
                                title={tab === 'organizations'
                                    ? t('admin.career.emptyOrganizationTitle')
                                    : tab === 'job_simulations'
                                        ? t('admin.career.emptyJobSimulationTitle')
                                        : t('admin.career.emptyExperienceTitle')}
                                description={tab === 'organizations'
                                    ? t('admin.career.emptyOrganizationDescription')
                                    : tab === 'job_simulations'
                                        ? t('admin.career.emptyJobSimulationDescription')
                                        : t('admin.career.emptyExperienceDescription')}
                                actionLabel={createLabelByTab[tab]}
                                onAction={openCreate}
                            />
                        ) : (
                            visibleExperiences.map((exp) => (
                                <Card key={exp.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                                    <div className="space-y-1 min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="text-sm font-bold text-[#171712] dark:text-white">
                                                {exp.position}
                                            </h3>
                                            <span className="text-[#5c574b] dark:text-[#a79e8b]" aria-hidden="true">/</span>
                                            <span className="text-xs font-semibold text-[#7a5d29] dark:text-[#d6bc80]">
                                                {exp.company_name}
                                            </span>
                                            {exp.is_current && <Badge variant="success" size="sm">{t('admin.career.current')}</Badge>}
                                        </div>
                                        <p className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                            {formatMonthYear(exp.start_date)} {t('admin.career.dateRange')}{' '}
                                            {exp.is_current ? t('admin.career.present') : formatMonthYear(exp.end_date)}
                                            {exp.location && ` (${exp.location})`}
                                        </p>
                                        {exp.description && (
                                            <p className="line-clamp-2 text-xs leading-relaxed text-[#5c574b] dark:text-[#a79e8b]">
                                                {exp.description}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label={t('admin.career.editExperienceAria', { position: exp.position, company: exp.company_name })}
                                            onClick={() => openEditExperience(exp)}
                                        >
                                            <Edit2 className="h-4 w-4" aria-hidden="true" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            aria-label={t('admin.career.deleteExperienceAria', { company: exp.company_name })}
                                            onClick={() =>
                                                setDeleteTarget({
                                                    type: tab,
                                                    routeKey: exp.route_key ?? '',
                                                    name: t('admin.career.experienceAt', { position: exp.position, company: exp.company_name }),
                                                })
                                            }
                                        >
                                            <Trash2 className="h-4 w-4 text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true" />
                                        </Button>
                                    </div>
                                </Card>
                            ))
                        )
                    ) : educations.length === 0 ? (
                        <EmptyState
                            icon={<GraduationCap className="h-8 w-8" />}
                            title={t('admin.career.emptyEducationTitle')}
                            description={t('admin.career.emptyEducationDescription')}
                            actionLabel={t('admin.career.addEducation')}
                            onAction={openCreate}
                        />
                    ) : (
                        educations.map((edu) => (
                            <Card key={edu.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                                <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h3 className="text-sm font-bold text-[#171712] dark:text-white">
                                            {edu.institution}
                                        </h3>
                                        <span className="text-[#5c574b] dark:text-[#a79e8b]" aria-hidden="true">/</span>
                                        <span className="text-xs font-semibold text-[#7a5d29] dark:text-[#d6bc80]">
                                            {edu.degree}
                                        </span>
                                    </div>
                                    <p className="text-xs font-mono text-[#5c574b] dark:text-[#a79e8b]">
                                        {edu.field_of_study} | {formatMonthYear(edu.start_date)} {t('admin.career.dateRange')}{' '}
                                        {edu.is_current ? t('admin.career.present') : formatMonthYear(edu.end_date)}
                                        {edu.grade && ` ${t('admin.career.gpa', { grade: edu.grade })}`}
                                    </p>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={t('admin.career.editEducationAria', { institution: edu.institution })}
                                        onClick={() => openEditEducation(edu)}
                                    >
                                        <Edit2 className="h-4 w-4" aria-hidden="true" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label={t('admin.career.deleteEducationAria', { institution: edu.institution })}
                                        onClick={() =>
                                            setDeleteTarget({
                                                type: 'educations',
                                                routeKey: edu.route_key ?? '',
                                                name: edu.institution,
                                            })
                                        }
                                    >
                                        <Trash2 className="h-4 w-4 text-[#991B1B] dark:text-[#FDA4AF]" aria-hidden="true" />
                                    </Button>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            </div>

            <Modal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                title={createModalTitleByTab[tab]}
                maxWidth="lg"
                footer={
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setIsCreateOpen(false)}>
                            {t('actions.cancel')}
                        </Button>
                        <Button
                            size="sm"
                            onClick={handleCreateSubmit}
                            isLoading={!isEducationTab ? expForm.processing : eduForm.processing}
                        >
                            {t('actions.save')}
                        </Button>
                    </div>
                }
            >
                {!isEducationTab
                    ? renderExperienceFields('create')
                    : renderEducationFields('create')}
            </Modal>

            {editingExperience && (
                <Modal
                    isOpen={Boolean(editingExperience)}
                    onClose={() => setEditingExperience(null)}
                    title={editModalTitleByType[editingExperience.experience_type]}
                    maxWidth="lg"
                    footer={
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setEditingExperience(null)}>
                                {t('actions.cancel')}
                            </Button>
                            <Button size="sm" onClick={handleEditExperience} isLoading={expForm.processing}>
                                {t('actions.update')}
                            </Button>
                        </div>
                    }
                >
                    {renderExperienceFields('edit')}
                </Modal>
            )}

            {editingEducation && (
                <Modal
                    isOpen={Boolean(editingEducation)}
                    onClose={() => setEditingEducation(null)}
                    title={t('admin.career.editEducationTitle')}
                    maxWidth="lg"
                    footer={
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setEditingEducation(null)}>
                                {t('actions.cancel')}
                            </Button>
                            <Button size="sm" onClick={handleEditEducation} isLoading={eduForm.processing}>
                                {t('actions.update')}
                            </Button>
                        </div>
                    }
                >
                    {renderEducationFields('edit')}
                </Modal>
            )}

            {deleteTarget && (
                <Modal
                    isOpen={Boolean(deleteTarget)}
                    onClose={() => setDeleteTarget(null)}
                    title={t('admin.career.deleteTitle')}
                    description={t('admin.career.deleteDescription', { name: deleteTarget.name })}
                    footer={
                        <div className="flex gap-2">
                            <Button variant="outline" size="sm" onClick={() => setDeleteTarget(null)}>
                                {t('actions.cancel')}
                            </Button>
                            <Button variant="destructive" size="sm" onClick={handleDelete}>
                                {t('admin.career.deleteConfirm')}
                            </Button>
                        </div>
                    }
                >
                    <Alert variant="error">
                        {t('admin.career.deleteNotice')}
                    </Alert>
                </Modal>
            )}
        </AdminLayout>
    );
}
