'use client'

import { useState } from 'react'
import { Link, useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Nav } from '@/components/branding/nav'
import type { SessionUser } from '@/shared/auth'
import { createOrg } from '@/server/orgs/actions'
import { UpgradeModal } from '@/components/billing/upgrade-modal'

function deriveSlug(name: string) {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
}

type FormValues = {
  name: string
  slug: string
}

type CreateOrgFormProps = {
  user?: SessionUser | null
}

export function CreateOrgForm({ user }: CreateOrgFormProps) {
  const t = useTranslations('orgs')
  const router = useRouter()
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
  const initial = watchedName.trim().charAt(0).toUpperCase() || '?'

  async function onSubmit({ name }: FormValues) {
    const finalSlug = slugTouched ? watchedSlug : deriveSlug(name)
    const result = await createOrg({ name: name.trim(), slug: finalSlug })
    if (!result.ok) {
      if (result.code === 'plan_limit') {
        setUpgradeOpen(true)
        return
      }
      toast.error(result.message ?? t('create.errorCreate'))
      return
    }
    router.push(`/orgs/${result.data.slug}/projects`)
  }

  return (
    <div className="bg-cg-bg-400 relative flex min-h-screen flex-col overflow-hidden">
      <Nav user={user} />

      <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-12">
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

            <div className="mb-6 flex justify-center">
              <button
                type="button"
                aria-label={t('create.avatarUpload')}
                className="border-cg-indigo-600 bg-cg-indigo-950 hover:border-cg-indigo-300 group relative flex h-16 w-16 items-center justify-center rounded-full border-2 transition-colors"
              >
                <span className="text-cg-indigo-100 text-[22px] font-bold">
                  {initial}
                </span>
                <div className="absolute inset-0 flex items-center justify-center rounded-full bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                  <span className="font-sans text-[9px] text-white">
                    {t('create.upload')}
                  </span>
                </div>
              </button>
            </div>

            <div className="mb-4">
              <label
                htmlFor="org-name"
                className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
              >
                {t('create.nameLabel')}
              </label>
              <input
                id="org-name"
                className="border-cg-bg-100 bg-cg-white-200 text-cg-neutral-100 placeholder:text-cg-neutral-400 focus:border-cg-indigo-300 focus-visible:ring-cg-indigo-300 w-full rounded-lg border px-3.5 py-2.5 text-[13px] transition-colors outline-none focus-visible:ring-2"
                placeholder={t('create.namePlaceholder')}
                autoFocus
                {...register('name', { required: true })}
              />
            </div>

            <div className="mb-7">
              <label
                htmlFor="org-slug"
                className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
              >
                {t('create.slugLabel')}
              </label>
              <div className="border-cg-bg-100 bg-cg-white-200 focus-within:border-cg-indigo-300 flex items-center rounded-lg border transition-colors">
                <span className="text-cg-neutral-400 border-cg-bg-100 border-r px-3 py-2.5 font-mono text-[11px] whitespace-nowrap">
                  canarygate.com/
                </span>
                <input
                  id="org-slug"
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
                href="/orgs"
                className="border-cg-bg-100 hover:border-cg-neutral-600 text-cg-neutral-300 hover:text-cg-neutral-200 rounded-lg border px-5 py-2.5 text-[13px] font-medium transition-colors"
              >
                {t('create.cancel')}
              </Link>
            </div>
          </form>

          <UpgradeModal
            open={upgradeOpen}
            onClose={() => setUpgradeOpen(false)}
            plan="free"
            featureLabel={t('upgrade.featureOrganizations')}
            description={t('upgrade.organizationsDescription')}
          />
        </div>
      </div>
    </div>
  )
}
