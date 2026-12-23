'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { DangerZone } from '@/components/patterns/danger-zone'
import { DangerZoneAction } from '@/components/patterns/danger-zone-action'
import { LockedFeatureCard } from '@/components/billing/locked-feature-card'
import { useOrgPlan } from '@/components/org/org-plan-context'
import { useRouter } from '@/i18n/navigation'
import { useForm } from 'react-hook-form'
import {
  updateProject,
  deleteProject,
  toggleProjectActive,
  regenerateApiKey,
  regeneratePublicKey,
  updateWebhook
} from '@/server/projects/actions'

type Props = {
  orgId: string
  projectId: string
  orgSlug: string
  initialName: string
  initialSlug: string
  initialActive: boolean
  initialApiKey: string
  initialPublicKey: string
  initialWebhookUrl: string
}

type GeneralFormValues = {
  name: string
  slug: string
}

type WebhookFormValues = {
  webhookUrl: string
}

export function ProjectSettingsForm({
  orgId,
  projectId,
  orgSlug,
  initialName,
  initialSlug,
  initialActive,
  initialApiKey,
  initialPublicKey,
  initialWebhookUrl
}: Props) {
  const t = useTranslations('projects')
  const router = useRouter()
  const plan = useOrgPlan()
  const canUseWebhooks = plan !== 'free'

  const generalForm = useForm<GeneralFormValues>({
    defaultValues: { name: initialName, slug: initialSlug }
  })
  const webhookForm = useForm<WebhookFormValues>({
    defaultValues: { webhookUrl: initialWebhookUrl }
  })

  const [apiKey, setApiKey] = useState(initialApiKey)
  const [publicKey, setPublicKey] = useState(initialPublicKey)
  const [isActive, setIsActive] = useState(initialActive)
  const [isTogglePending, setIsTogglePending] = useState(false)
  const [isRegenerating, setIsRegenerating] = useState(false)
  const [isRegeneratingPublicKey, setIsRegeneratingPublicKey] = useState(false)
  const [apiKeyRevealed, setApiKeyRevealed] = useState(false)
  const [copied, setCopied] = useState(false)
  const [publicKeyCopied, setPublicKeyCopied] = useState(false)

  async function onSaveGeneral(data: GeneralFormValues) {
    const res = await updateProject(orgId, projectId, {
      name: data.name,
      slug: data.slug
    })
    if (!res.ok) {
      toast.error(res.message ?? t('settings.general.errorSave'))
      return
    }
    toast.success(t('settings.general.saved'))
    router.refresh()
  }

  const handleRegenerate = async () => {
    setIsRegenerating(true)
    const res = await regenerateApiKey(orgId, projectId)
    setIsRegenerating(false)
    if (res.ok) {
      setApiKey(res.data)
      setApiKeyRevealed(true)
      toast.success(t('settings.apiKey.regenerated'))
    } else {
      toast.error(res.message ?? t('settings.apiKey.errorRegenerate'))
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(apiKey)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleRegeneratePublicKey = async () => {
    setIsRegeneratingPublicKey(true)
    const res = await regeneratePublicKey(orgId, projectId)
    setIsRegeneratingPublicKey(false)
    if (res.ok) {
      setPublicKey(res.data)
      toast.success(t('settings.publicKey.regenerated'))
    } else {
      toast.error(res.message ?? t('settings.publicKey.errorRegenerate'))
    }
  }

  const handleCopyPublicKey = () => {
    navigator.clipboard.writeText(publicKey)
    setPublicKeyCopied(true)
    setTimeout(() => setPublicKeyCopied(false), 2000)
  }

  async function onSaveWebhook(data: WebhookFormValues) {
    const res = await updateWebhook(orgId, projectId, data.webhookUrl || null)
    if (!res.ok) {
      toast.error(res.message ?? t('settings.webhook.errorSave'))
      return
    }
    toast.success(t('settings.webhook.saved'))
  }

  const handleDelete = async () => {
    const res = await deleteProject(orgId, projectId)
    if (!res.ok) {
      toast.error(res.message ?? t('settings.delete.error'))
      return false
    }
    router.push(`/orgs/${orgSlug}/projects`)
    return true
  }

  const handleToggleActive = async () => {
    if (isTogglePending) {
      return false
    }

    setIsTogglePending(true)
    const res = await toggleProjectActive(orgId, projectId)
    setIsTogglePending(false)

    if (!res.ok) {
      toast.error(res.message ?? t('settings.toggle.error'))
      return false
    }

    setIsActive(res.data.active)
    toast.success(
      res.data.active
        ? t('settings.toggle.reactivated')
        : t('settings.toggle.deactivated')
    )
    router.refresh()
    return true
  }

  const maskedKey = '••••••••••••••••••••••••••••••••'
  const hasKey = apiKey.length > 0
  let toggleActionTitle = t('settings.toggle.reactivate.title')
  let toggleActionDescription = t('settings.toggle.reactivate.description')
  let toggleActionLabel = t('settings.toggle.reactivate.action')
  let toggleConfirmTitle = t('settings.toggle.reactivate.confirmTitle')
  let toggleConfirmDescription = t('settings.toggle.reactivate.confirmDescription')
  let toggleConfirmLabel = t('settings.toggle.reactivate.confirmLabel')

  if (isActive) {
    toggleActionTitle = t('settings.toggle.deactivate.title')
    toggleActionDescription = t('settings.toggle.deactivate.description')
    toggleActionLabel = t('settings.toggle.deactivate.action')
    toggleConfirmTitle = t('settings.toggle.deactivate.confirmTitle')
    toggleConfirmDescription = t('settings.toggle.deactivate.confirmDescription')
    toggleConfirmLabel = t('settings.toggle.deactivate.confirmLabel')
  }

  if (isTogglePending) {
    toggleActionLabel = t('settings.toggle.updating')
  }

  return (
    <div className="flex flex-col gap-4 px-4 py-6 sm:px-8">
      <form
        onSubmit={generalForm.handleSubmit(onSaveGeneral)}
        className="border-cg-bg-100 bg-cg-white-300 rounded-xl border p-5"
      >
        <h3 className="mb-4 text-[13px] font-semibold text-white">
          {t('settings.general.title')}
        </h3>
        <div className="flex flex-col gap-3">
          <div>
            <label
              htmlFor="project-settings-name"
              className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
            >
              {t('settings.general.nameLabel')}
            </label>
            <input
              id="project-settings-name"
              className="border-cg-bg-100 bg-cg-white-200 text-cg-neutral-100 focus:border-cg-indigo-300 focus-visible:ring-cg-indigo-300 w-full rounded-lg border px-3.5 py-2.5 text-[13px] outline-none focus-visible:ring-2"
              {...generalForm.register('name', { required: true })}
            />
          </div>
          <div>
            <label
              htmlFor="project-settings-slug"
              className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
            >
              {t('settings.general.slugLabel')}
            </label>
            <div className="border-cg-bg-100 flex overflow-hidden rounded-lg border">
              <span className="border-cg-bg-100 bg-cg-bg-200 text-cg-neutral-500 max-w-[40%] shrink-0 truncate border-r px-3 py-2.5 font-mono text-[12px]">
                {orgSlug}/
              </span>
              <input
                id="project-settings-slug"
                className="bg-cg-white-200 text-cg-indigo-100 min-w-0 flex-1 px-3 py-2.5 font-mono text-[12px] outline-none focus-visible:border-cg-indigo-300 focus-visible:ring-cg-indigo-300 focus-visible:ring-2"
                {...generalForm.register('slug', { required: true })}
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={generalForm.formState.isSubmitting}
            className="bg-cg-indigo-300 hover:bg-cg-indigo-400 w-full rounded-lg px-4 py-2 text-[12px] font-semibold text-white transition-colors disabled:opacity-50 sm:w-auto sm:self-start"
          >
            {generalForm.formState.isSubmitting
              ? t('settings.general.saving')
              : t('settings.general.save')}
          </button>
        </div>
      </form>

      <div className="border-cg-bg-100 bg-cg-white-300 rounded-xl border p-5">
        <h3 className="mb-1 text-[13px] font-semibold text-white">
          {t('settings.publicKey.title')}
        </h3>
        <p className="text-cg-neutral-300 mb-4 text-[11px]">
          {t('settings.publicKey.description')}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="border-cg-bg-100 bg-cg-white-200 text-cg-indigo-100 min-w-0 flex-1 truncate rounded-lg border px-4 py-2.5 font-mono text-[12px]">
            {publicKey || t('settings.publicKey.empty')}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopyPublicKey}
              disabled={!publicKey}
              className="border-cg-bg-100 bg-cg-white-200 text-cg-neutral-300 flex-1 rounded-lg border px-3 py-2.5 text-[12px] transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-cg-neutral-300 sm:flex-none"
            >
              {publicKeyCopied
                ? t('settings.publicKey.copied')
                : t('settings.publicKey.copy')}
            </button>
          </div>
        </div>
        <button
          onClick={handleRegeneratePublicKey}
          disabled={isRegeneratingPublicKey}
          className="text-cg-neutral-500 hover:text-cg-neutral-300 mt-3 font-sans text-[11px] transition-colors disabled:opacity-50"
        >
          {isRegeneratingPublicKey
            ? t('settings.publicKey.regenerating')
            : t('settings.publicKey.regenerate')}
        </button>
      </div>

      <div className="border-cg-bg-100 bg-cg-white-300 rounded-xl border p-5">
        <h3 className="mb-1 text-[13px] font-semibold text-white">
          {t('settings.apiKey.title')}
        </h3>
        <p className="text-cg-neutral-300 mb-4 text-[11px]">
          {t('settings.apiKey.description')}
        </p>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="border-cg-bg-100 bg-cg-white-200 text-cg-indigo-100 min-w-0 flex-1 truncate rounded-lg border px-4 py-2.5 font-mono text-[12px]">
            {hasKey && apiKeyRevealed ? apiKey : maskedKey}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!hasKey}
              title={hasKey ? undefined : t('settings.apiKey.regenerateHint')}
              className="border-cg-bg-100 bg-cg-white-200 text-cg-neutral-300 flex-1 rounded-lg border px-3 py-2.5 text-[12px] transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-cg-neutral-300 sm:flex-none"
            >
              {copied ? t('settings.apiKey.copied') : t('settings.apiKey.copy')}
            </button>
            <button
              type="button"
              onClick={() => setApiKeyRevealed((v) => !v)}
              disabled={!hasKey}
              title={hasKey ? undefined : t('settings.apiKey.regenerateHint')}
              className="border-cg-bg-100 bg-cg-white-200 text-cg-neutral-300 flex-1 rounded-lg border px-3 py-2.5 text-[12px] transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:text-cg-neutral-300 sm:flex-none"
            >
              {apiKeyRevealed
                ? t('settings.apiKey.hide')
                : t('settings.apiKey.reveal')}
            </button>
          </div>
        </div>
        {!hasKey && (
          <p className="text-cg-neutral-500 mt-2 text-[11px]">
            {t('settings.apiKey.securityNote')}
          </p>
        )}
        <button
          onClick={handleRegenerate}
          disabled={isRegenerating}
          className="text-cg-neutral-500 hover:text-cg-neutral-300 mt-3 font-sans text-[11px] transition-colors disabled:opacity-50"
        >
          {isRegenerating
            ? t('settings.apiKey.regenerating')
            : t('settings.apiKey.regenerate')}
        </button>
      </div>

      {canUseWebhooks ? (
        <form
          onSubmit={webhookForm.handleSubmit(onSaveWebhook)}
          className="border-cg-bg-100 bg-cg-white-300 rounded-xl border p-5"
        >
          <h3 className="mb-1 text-[13px] font-semibold text-white">
            {t('settings.webhook.title')}
          </h3>
          <p className="text-cg-neutral-300 mb-4 text-[11px]">
            {t('settings.webhook.description')}
          </p>
          <label
            htmlFor="project-settings-webhook-url"
            className="text-cg-neutral-400 mb-1.5 block font-sans text-[11px]"
          >
            {t('settings.webhook.urlLabel')}
          </label>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              id="project-settings-webhook-url"
              className="border-cg-bg-100 bg-cg-white-200 text-cg-neutral-500 focus:border-cg-indigo-300 focus:text-cg-neutral-100 focus-visible:ring-cg-indigo-300 w-full min-w-0 rounded-lg border px-4 py-2.5 font-mono text-[12px] outline-none focus-visible:ring-2 sm:flex-1"
              placeholder={t('settings.webhook.urlPlaceholder')}
              {...webhookForm.register('webhookUrl')}
            />
            <button
              type="submit"
              disabled={webhookForm.formState.isSubmitting}
              className="bg-cg-indigo-300 hover:bg-cg-indigo-400 w-full rounded-lg px-3 py-2.5 text-[12px] font-semibold text-white transition-colors disabled:opacity-50 sm:w-auto"
            >
              {webhookForm.formState.isSubmitting
                ? t('settings.webhook.saving')
                : t('settings.webhook.save')}
            </button>
          </div>
        </form>
      ) : (
        <LockedFeatureCard
          title={t('settings.webhook.title')}
          description={t('settings.webhook.lockedDescription')}
          plan={plan}
          featureLabel={t('settings.webhook.title')}
          className="bg-cg-white-300 p-5"
        />
      )}

      <div className="flex flex-col gap-3">
        <DangerZone>
          <DangerZoneAction
            title={toggleActionTitle}
            description={toggleActionDescription}
            actionLabel={toggleActionLabel}
            confirmTitle={toggleConfirmTitle}
            confirmDescription={toggleConfirmDescription}
            confirmLabel={toggleConfirmLabel}
            isPending={isTogglePending}
            onAction={handleToggleActive}
          />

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
    </div>
  )
}
