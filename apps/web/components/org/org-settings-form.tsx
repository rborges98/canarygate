'use client'

import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useForm, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { DangerZone } from '@/components/patterns/danger-zone'
import { DangerZoneAction } from '@/components/patterns/danger-zone-action'
import { updateOrg, deleteOrg } from '@/server/orgs/actions'

type Props = {
  orgId: string
  initialName: string
  initialSlug: string
}

type FormValues = {
  name: string
  slug: string
}

export function OrgSettingsForm({ orgId, initialName, initialSlug }: Props) {
  const t = useTranslations('orgs')
  const router = useRouter()
  const {
    control,
    register,
    handleSubmit,
    formState: { isSubmitting }
  } = useForm<FormValues>({
    defaultValues: { name: initialName, slug: initialSlug }
  })

  const name = useWatch({ control, name: 'name' }) ?? ''

  async function onSubmit(data: FormValues) {
    const result = await updateOrg(orgId, { name: data.name, slug: data.slug })
    if (!result.ok) {
      toast.error(result.message ?? t('settings.errorSave'))
      return
    }

    toast.success(t('settings.saved'))
    router.replace(`/orgs/${result.data.slug}/settings`)
    router.refresh()
  }

  const handleDelete = async () => {
    const result = await deleteOrg(orgId)
    if (!result.ok) {
      toast.error(result.message ?? t('settings.delete.error'))
      return false
    }
    router.push('/orgs')
    return true
  }

  return (
    <div className="flex flex-col gap-4 px-4 py-6 sm:px-8">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="border-cg-bg-100 bg-cg-white-300 rounded-xl border p-5"
      >
        <h3 className="mb-4 text-[13px] font-semibold text-white">{t('settings.general')}</h3>
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <div className="border-cg-indigo-600 bg-cg-indigo-950 text-cg-indigo-100 flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border text-[22px] font-bold">
              {name[0]?.toUpperCase()}
            </div>
            <div className="flex-1">
              <label
                htmlFor="org-settings-name"
                className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
              >
                {t('settings.nameLabel')}
              </label>
              <input
                id="org-settings-name"
                className="border-cg-bg-100 bg-cg-white-200 text-cg-neutral-100 focus:border-cg-indigo-300 focus-visible:ring-cg-indigo-300 w-full rounded-lg border px-3.5 py-2.5 text-[13px] outline-none focus-visible:ring-2"
                {...register('name', { required: true })}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="org-settings-slug"
              className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
            >
              {t('settings.slugLabel')}
            </label>
            <div className="border-cg-bg-100 flex overflow-hidden rounded-lg border">
              <span className="border-cg-bg-100 bg-cg-bg-200 text-cg-neutral-500 shrink-0 border-r px-3 py-2.5 font-mono text-[12px]">
                canarygate.com/
              </span>
              <input
                id="org-settings-slug"
                className="bg-cg-white-200 text-cg-indigo-100 min-w-0 flex-1 px-3 py-2.5 font-mono text-[12px] outline-none focus-visible:border-cg-indigo-300 focus-visible:ring-cg-indigo-300 focus-visible:ring-2"
                {...register('slug', { required: true })}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="bg-cg-indigo-300 hover:bg-cg-indigo-400 w-full rounded-lg px-4 py-2 text-[12px] font-semibold text-white transition-colors disabled:opacity-50 sm:w-auto sm:self-start"
          >
            {isSubmitting ? t('settings.saving') : t('settings.save')}
          </button>
        </div>
      </form>

      <DangerZone>
        <DangerZoneAction
          title={t('settings.delete.title')}
          description={t('settings.delete.description')}
          actionLabel={t('settings.delete.action')}
          confirmTitle={t('settings.delete.confirmTitle')}
          confirmDescription={t('settings.delete.confirmDescription')}
          confirmLabel={t('settings.delete.confirmLabel')}
          onAction={handleDelete}
        />
      </DangerZone>
    </div>
  )
}
