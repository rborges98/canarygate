'use client'

import { useRouter } from '@/i18n/navigation'
import { useEffect, useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useForm, FormProvider } from 'react-hook-form'
import { DangerZone } from '@/components/patterns/danger-zone'
import { DangerZoneAction } from '@/components/patterns/danger-zone-action'
import { FlagFormHeader } from './flag-form-header'
import { GeneralInfoCard } from './general-info-card'
import { ConfigurationCard } from './configuration-card'
import { ScheduleCard } from './schedule-card'
import { AutoRolloutCard } from './auto-rollout-card'
import { EnvironmentReplicateCard } from './environment-replicate-card'
import { toast } from 'sonner'
import { updateFlag, deleteFlag, createFlag } from '@/server/flags/actions'
import { UpgradeModal } from '@/components/billing/upgrade-modal'
import { LockedFeatureCard } from '@/components/billing/locked-feature-card'
import {
  useOrgEarlyAccess,
  useOrgPlan
} from '@/components/org/org-plan-context'
import type { FlagFormProps, FlagFormData } from './shared'
import { ENVIRONMENTS } from '@/shared/environments'

export type { FlagFormData } from './shared'

function toIsoScheduleDate(scheduleDate: string) {
  const date = new Date(scheduleDate)
  if (isNaN(date.getTime())) {
    return scheduleDate
  }
  return date.toISOString()
}

function buildDefaultValues(
  initialData?: FlagFormProps['initialData']
): FlagFormData {
  return {
    name: initialData?.name ?? '',
    key: initialData?.key ?? '',
    description: initialData?.description ?? '',
    type: initialData?.type ?? 'boolean',
    defaultEnabled: initialData?.defaultEnabled ?? false,
    rolloutPercent: initialData?.rolloutPercent ?? 25,
    replicateToAll: true,
    environmentSlugs: ENVIRONMENTS.map((e) => e.slug),
    scheduleEnabled: initialData?.scheduleEnabled ?? false,
    scheduleDate: initialData?.scheduleDate ?? '',
    scheduleAction: initialData?.scheduleAction ?? 'enable',
    autoRolloutEnabled: initialData?.autoRolloutEnabled ?? false,
    increaseBy: initialData?.increaseBy ?? 10,
    everyValue: initialData?.everyValue ?? 1,
    everyUnit: initialData?.everyUnit ?? 'hours',
    untilMax: initialData?.untilMax ?? 100,
    autoRolloutNextAt: initialData?.autoRolloutNextAt ?? '',
    scheduleRolloutPercent: initialData?.scheduleRolloutPercent ?? 25
  }
}

export function FlagForm({
  mode,
  orgId,
  projectId,
  orgSlug,
  projectSlug,
  environmentSlug,
  flagId,
  initialData
}: FlagFormProps) {
  const t = useTranslations('flags')
  const router = useRouter()
  const plan = useOrgPlan()
  const earlyAccess = useOrgEarlyAccess()
  const canUseAdvancedRollout =
    earlyAccess || plan === 'pro' || plan === 'enterprise'
  const [upgradeOpen, setUpgradeOpen] = useState(false)

  const initialDataSignature = useMemo(
    () => JSON.stringify(initialData ?? null),
    [initialData]
  )

  const methods = useForm<FlagFormData>({
    defaultValues: buildDefaultValues(initialData)
  })

  useEffect(() => {
    if (!initialData || methods.formState.isDirty) {
      return
    }
    methods.reset(buildDefaultValues(initialData))
  }, [initialDataSignature, methods])

  const flagsHref = environmentSlug
    ? `/orgs/${orgSlug}/projects/${projectSlug}/flags?env=${environmentSlug}`
    : `/orgs/${orgSlug}/projects/${projectSlug}/flags`

  const backHref = flagsHref

  const onSubmit = async (data: FlagFormData) => {
    try {
      if (mode === 'edit' && flagId) {
        const res = await updateFlag(
          orgId,
          projectId,
          flagId,
          {
            name: data.name,
            description: data.description,
            type: data.type,
            enabled: data.defaultEnabled,
            rolloutPercent: data.rolloutPercent,
            scheduleEnabled: canUseAdvancedRollout
              ? data.scheduleEnabled
              : false,
            scheduleDate:
              canUseAdvancedRollout && data.scheduleEnabled
                ? toIsoScheduleDate(data.scheduleDate)
                : null,
            scheduleAction: data.scheduleAction,
            scheduleRolloutPercent: data.scheduleRolloutPercent,
            autoRolloutEnabled: canUseAdvancedRollout
              ? data.autoRolloutEnabled
              : false,
            autoRolloutIncreaseBy: data.increaseBy,
            autoRolloutEveryValue: data.everyValue,
            autoRolloutEveryUnit: data.everyUnit,
            autoRolloutUntilMax: data.untilMax
          },
          environmentSlug
        )
        if (!res.ok) {
          if (res.code === 'plan_limit') {
            setUpgradeOpen(true)
            return
          }
          toast.error(res.message ?? t('form.somethingWentWrong'))
          return
        }
        toast.success(t('form.saved'))
      } else {
        if (!data.replicateToAll && data.environmentSlugs.length === 0) {
          toast.error(t('form.selectAtLeastOne'))
          return
        }
        const targetEnvs = data.replicateToAll
          ? undefined
          : data.environmentSlugs
        const res = await createFlag(orgId, projectId, {
          name: data.name,
          key: data.key,
          description: data.description,
          type: data.type,
          enabled: data.defaultEnabled,
          rolloutPercent: data.rolloutPercent,
          scheduleEnabled: canUseAdvancedRollout
            ? data.scheduleEnabled
            : false,
          scheduleDate:
            canUseAdvancedRollout && data.scheduleEnabled
              ? toIsoScheduleDate(data.scheduleDate)
              : null,
          scheduleAction: data.scheduleAction,
          scheduleRolloutPercent: data.scheduleRolloutPercent,
          autoRolloutEnabled: canUseAdvancedRollout
            ? data.autoRolloutEnabled
            : false,
          autoRolloutIncreaseBy: data.increaseBy,
          autoRolloutEveryValue: data.everyValue,
          autoRolloutEveryUnit: data.everyUnit,
          autoRolloutUntilMax: data.untilMax,
          environments: targetEnvs
        })
        if (!res.ok) {
          if (res.code === 'plan_limit') {
            setUpgradeOpen(true)
            return
          }
          toast.error(res.message ?? t('form.somethingWentWrong'))
          return
        }
        toast.success(t('form.created'))
      }
      router.push(flagsHref)
    } catch (err) {
      console.error(err)
      toast.error(t('form.somethingWentWrong'))
    }
  }

  const handleDelete = async () => {
    if (!flagId) {
      return false
    }

    const res = await deleteFlag(orgId, projectId, flagId)
    if (!res.ok) {
      toast.error(res.message ?? t('form.deleteFailed'))
      return false
    }
    router.push(flagsHref)
    return true
  }

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(onSubmit)}
        className="px-4 py-4 sm:px-8 sm:py-6"
      >
        <FlagFormHeader mode={mode} backHref={backHref} />

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-5">
          <GeneralInfoCard
            initialKeyTouched={mode === 'edit' || !!initialData?.key}
          />
          <ConfigurationCard />
          {canUseAdvancedRollout ? (
            <>
              <ScheduleCard
                initialScheduleEnabled={initialData?.scheduleEnabled}
                initialScheduleDate={initialData?.scheduleDate}
              />
              <AutoRolloutCard />
            </>
          ) : (
            <>
              <LockedFeatureCard
                title={t('schedule.title')}
                description={t('schedule.lockedDescription')}
                plan={plan}
                featureLabel={t('schedule.title')}
                className="md:col-span-2 md:row-start-2"
              />
              <LockedFeatureCard
                title={t('autoRollout.title')}
                description={t('autoRollout.lockedDescription')}
                plan={plan}
                featureLabel={t('autoRollout.title')}
                className="md:col-span-3 md:row-start-2"
              />
            </>
          )}
        </div>

        {mode === 'new' && (
          <div className="mt-3.5">
            <EnvironmentReplicateCard />
          </div>
        )}

        {mode === 'edit' && (
          <div className="mt-3.5">
            <DangerZone>
              <DangerZoneAction
                title={t('form.delete.title')}
                description={t('form.delete.description')}
                actionLabel={t('form.delete.actionLabel')}
                confirmTitle={t('form.delete.confirmTitle')}
                confirmDescription={t('form.delete.confirmDescription')}
                confirmLabel={t('form.delete.confirmLabel')}
                onAction={handleDelete}
              />
            </DangerZone>
          </div>
        )}
      </form>

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        plan={plan}
        featureLabel={t('featureLabel')}
      />
    </FormProvider>
  )
}
