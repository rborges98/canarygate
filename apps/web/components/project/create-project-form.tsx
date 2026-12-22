'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Link, useRouter } from '@/i18n/navigation'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { createProject } from '@/server/projects/actions'
import { UpgradeModal } from '@/components/billing/upgrade-modal'
import { useOrgPlan } from '@/components/org/org-plan-context'

function deriveSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

type Props = {
  orgId: string
  orgSlug: string
}

type FormValues = {
  name: string
  slug: string
}

export function CreateProjectForm({ orgId, orgSlug }: Props) {
  const t = useTranslations('projects')
  const router = useRouter()
  const plan = useOrgPlan()
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { isSubmitting }
  } = useForm<FormValues>({ defaultValues: { name: '', slug: '' } })
  const [slugTouched, setSlugTouched] = useState(false)
  const [upgradeOpen, setUpgradeOpen] = useState(false)

  const [watchedName, watchedSlug] = watch(['name', 'slug'])
  const displaySlug = slugTouched ? watchedSlug : deriveSlug(watchedName)

  async function onSubmit({ name }: FormValues) {
    const finalSlug = slugTouched ? watchedSlug : deriveSlug(name)
    const res = await createProject(orgId, {
      name: name.trim(),
      slug: finalSlug
    })
    if (!res.ok) {
      if (res.code === 'plan_limit') {
        setUpgradeOpen(true)
        return
      }
      toast.error(res.message ?? t('create.errorCreate'))
      return
    }
    router.push(`/orgs/${orgSlug}/projects/${res.data.slug}/flags`)
  }

  return (
    <div className="flex items-start justify-center px-6 py-12">
      <div className="w-full max-w-md">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="border-cg-bg-100 bg-cg-white-300 rounded-2xl border p-8"
        >
          <h2 className="mb-1 text-[20px] font-bold text-white">
            {t('create.title')}
          </h2>
          <p className="text-cg-neutral-300 mb-7 font-sans text-[12px]">
            {t('create.subtitle')}
          </p>

          <div className="mb-4">
            <label
              htmlFor="project-name"
              className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
            >
              {t('create.nameLabel')}
            </label>
            <input
              id="project-name"
              className="border-cg-bg-100 bg-cg-white-200 text-cg-neutral-100 placeholder:text-cg-neutral-400 focus:border-cg-indigo-300 focus-visible:ring-cg-indigo-300 w-full rounded-lg border px-3.5 py-2.5 text-[13px] transition-colors outline-none focus-visible:ring-2"
              placeholder={t('create.namePlaceholder')}
              autoFocus
              {...register('name', { required: true })}
            />
          </div>

          <div className="mb-7">
            <label
              htmlFor="project-slug"
              className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
            >
              {t('create.slugLabel')}
            </label>
            <div className="border-cg-bg-100 bg-cg-white-200 focus-within:border-cg-indigo-300 flex items-center rounded-lg border transition-colors">
              <span className="text-cg-neutral-400 border-cg-bg-100 border-r px-3 py-2.5 font-mono text-[11px] max-w-[50%] truncate whitespace-nowrap">
                {orgSlug}/
              </span>
              <input
                id="project-slug"
                className="text-cg-neutral-100 placeholder:text-cg-neutral-500 min-w-0 flex-1 bg-transparent px-3 py-2.5 font-mono text-[12px] outline-none focus-visible:ring-cg-indigo-300 focus-visible:ring-2"
                value={displaySlug}
                placeholder={t('create.slugPlaceholder')}
                onChange={(e) => {
                  setSlugTouched(true)
                  setValue('slug', e.target.value)
                }}
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={!watchedName.trim() || isSubmitting}
              className="bg-cg-indigo-300 hover:bg-cg-indigo-400 flex-1 rounded-lg py-2.5 text-[13px] font-semibold text-white transition-colors disabled:opacity-40"
            >
              {isSubmitting ? t('create.submitting') : t('create.submit')}
            </button>
            <Link
              href={`/orgs/${orgSlug}/projects`}
              className="border-cg-bg-100 hover:border-cg-neutral-600 text-cg-neutral-300 hover:text-cg-neutral-200 rounded-lg border px-5 py-2.5 text-[13px] font-medium transition-colors"
            >
              {t('create.cancel')}
            </Link>
          </div>
        </form>
      </div>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        plan={plan}
        featureLabel="projects"
      />
    </div>
  )
}
