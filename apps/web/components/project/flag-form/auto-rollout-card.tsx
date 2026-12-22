'use client'

import { useState, useRef } from 'react'
import { useTranslations } from 'next-intl'
import { useFormContext, useWatch, Controller } from 'react-hook-form'
import { cn } from '@/shared/utils'
import { TrendingUp } from 'lucide-react'
import { Slider } from '@/components/ui/slider'
import { ToggleSwitch } from '@/components/ui/toggle-switch'
import { StepperInput } from '@/components/ui/stepper-input'
import { labelCls, SegmentedControl } from './shared'
import type { FlagFormData, EveryUnit } from './shared'

function calcIntervalMs(value: number, unit: EveryUnit) {
  const hourInMs = 60 * 60 * 1000
  const dayInMs = 24 * hourInMs
  const weekInMs = 7 * dayInMs

  if (unit === 'hours') {
    return value * hourInMs
  }

  if (unit === 'days') {
    return value * dayInMs
  }

  return value * weekInMs
}

function parseDateValue(value: string) {
  if (!value) {
    return null
  }

  const normalized = value.includes('T') ? value : value.replace(' ', 'T')
  const parsed = new Date(normalized)

  return Number.isNaN(parsed.getTime()) ? null : parsed
}

function formatDateTime(value: Date | null) {
  if (!value) {
    return null
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(value)
}

export function AutoRolloutCard() {
  const t = useTranslations('flags')
  const { control, setValue, formState } = useFormContext<FlagFormData>()
  const [showTooltip, setShowTooltip] = useState(false)
  const tooltipTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const [
    type,
    enabled,
    increaseBy,
    everyValue,
    everyUnit,
    untilMax,
    rolloutPercent,
    autoRolloutNextAt
  ] = useWatch({
    control,
    name: [
      'type',
      'autoRolloutEnabled',
      'increaseBy',
      'everyValue',
      'everyUnit',
      'untilMax',
      'rolloutPercent',
      'autoRolloutNextAt'
    ]
  })

  const isRolloutType = type === 'rollout'

  const handleToggleAttempt = () => {
    if (!isRolloutType) {
      setShowTooltip(true)
      if (tooltipTimer.current) {
        clearTimeout(tooltipTimer.current)
      }

      tooltipTimer.current = setTimeout(() => setShowTooltip(false), 2500)
      return
    }
    setValue('autoRolloutEnabled', !enabled)
  }

  const everyUnitLabel = {
    hours: t('autoRollout.units.hours', { count: everyValue }),
    days: t('autoRollout.units.days', { count: everyValue }),
    weeks: t('autoRollout.units.weeks', { count: everyValue })
  }[everyUnit]

  const doneIn = (() => {
    const steps = Math.max(
      1,
      Math.ceil((untilMax - rolloutPercent) / increaseBy)
    )
    const total = steps * everyValue
    return everyUnit === 'hours'
      ? `${total}h`
      : everyUnit === 'days'
        ? `${total}d`
        : `${total}w`
  })()

  const nextIncreasePreview = enabled
    ? new Date(Date.now() + calcIntervalMs(everyValue, everyUnit))
    : null
  const hasNextIncreaseDraft =
    !!formState.dirtyFields.autoRolloutEnabled ||
    !!formState.dirtyFields.everyValue ||
    !!formState.dirtyFields.everyUnit
  const nextIncreaseAt =
    hasNextIncreaseDraft || !autoRolloutNextAt
      ? nextIncreasePreview
      : parseDateValue(autoRolloutNextAt)
  const formattedNextIncrease = formatDateTime(nextIncreaseAt)

  return (
    <div
      className={cn(
        'col-span-1 rounded-xl border p-4 transition-all md:col-span-3 md:row-start-2',
        enabled ? 'border-cg-indigo-600 bg-cg-indigo-950' : 'border-cg-bg-100'
      )}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={handleToggleAttempt}
        onKeyDown={(e) => e.key === 'Enter' && handleToggleAttempt()}
        className="mb-3 flex w-full cursor-pointer items-center gap-2.5 text-left"
      >
        <TrendingUp
          size={20}
          strokeWidth={enabled ? 2.5 : 1.5}
          className={enabled ? 'text-cg-indigo-200' : 'text-cg-neutral-300'}
        />
        <p
          className={cn(
            'flex-1 text-[13px] font-semibold',
            enabled ? 'text-white' : 'text-cg-neutral-300'
          )}
        >
          {t('autoRollout.title')}
        </p>
        <div className="relative">
          <ToggleSwitch
            checked={enabled}
            onCheckedChange={handleToggleAttempt}
            label={t('autoRollout.title')}
          />
          {showTooltip && (
            <div className="border-cg-bg-100 bg-cg-bg-200 text-cg-neutral-300 absolute top-9 right-0 z-10 w-max max-w-[200px] rounded-lg border px-3 py-2 font-mono text-[11px] shadow-lg">
              <span className="border-cg-bg-100 bg-cg-bg-200 absolute -top-[5px] right-3 h-2.5 w-2.5 rotate-45 border-t border-l" />
              {t('autoRollout.onlyRollout')}
            </div>
          )}
        </div>
      </div>

      <div
        className={cn(
          'flex flex-col gap-3 transition-opacity',
          !enabled && 'pointer-events-none opacity-30'
        )}
      >
        <div className="flex flex-col gap-3">
          <Controller
            name="increaseBy"
            control={control}
            render={({ field }) => (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className={labelCls}>{t('autoRollout.increaseBy')}</label>
                  <span className="text-cg-neutral-100 font-mono text-[13px] font-semibold">
                    {field.value}%
                  </span>
                </div>
                <Slider
                  value={[field.value]}
                  min={1}
                  max={100}
                  onValueChange={([v]) => field.onChange(v)}
                />
              </div>
            )}
          />
          <Controller
            name="untilMax"
            control={control}
            render={({ field }) => (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className={labelCls}>{t('autoRollout.maxRollout')}</label>
                  <span className="text-cg-neutral-100 font-mono text-[13px] font-semibold">
                    {field.value}%
                  </span>
                </div>
                <Slider
                  value={[field.value]}
                  min={1}
                  max={100}
                  onValueChange={([v]) => field.onChange(v)}
                />
              </div>
            )}
          />
        </div>

        <div>
          <label id="auto-rollout-interval-label" className={labelCls}>
            {t('autoRollout.interval')}
          </label>
          <div
            role="group"
            aria-labelledby="auto-rollout-interval-label"
            className="flex flex-col gap-2 sm:flex-row sm:items-stretch"
          >
            <div className="w-full sm:w-28 sm:shrink-0">
              <Controller
                name="everyValue"
                control={control}
                render={({ field }) => (
                  <StepperInput
                    value={field.value}
                    min={1}
                    max={999}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
            <div className="min-w-0 flex-1">
              <Controller
                name="everyUnit"
                control={control}
                render={({ field }) => (
                  <SegmentedControl
                    options={[
                      { label: t('autoRollout.options.hours'), value: 'hours' as EveryUnit },
                      { label: t('autoRollout.options.days'), value: 'days' as EveryUnit },
                      { label: t('autoRollout.options.weeks'), value: 'weeks' as EveryUnit }
                    ]}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          </div>
        </div>

        <p className="text-cg-neutral-300 font-mono text-[11px]">
          {t('autoRollout.summary', {
            increaseBy,
            everyValue,
            unit: everyUnitLabel,
            doneIn
          })}
        </p>

        {enabled && formattedNextIncrease && (
          <p className="text-cg-indigo-200 font-mono text-[11px]">
            {t('autoRollout.nextIncrease', { date: formattedNextIncrease })}
          </p>
        )}
      </div>
    </div>
  )
}
