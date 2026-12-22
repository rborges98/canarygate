'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useFormContext, useWatch } from 'react-hook-form'
import { cn } from '@/shared/utils'
import { Info } from 'lucide-react'
import { inputCls, labelCls } from './shared'
import type { FlagFormData } from './shared'

type Props = {
  initialKeyTouched?: boolean
}

export function GeneralInfoCard({ initialKeyTouched = false }: Props) {
  const t = useTranslations('flags')
  const { register, control, setValue } = useFormContext<FlagFormData>()
  const [keyTouched, setKeyTouched] = useState(initialKeyTouched)

  const [name, key] = useWatch({ control, name: ['name', 'key'] })

  useEffect(() => {
    if (!keyTouched) {
      const derived = name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')
      setValue('key', derived)
    }
  }, [name, keyTouched, setValue])

  const displayKey = keyTouched
    ? key
    : name
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^a-z0-9-]/g, '')

  return (
    <div className="border-cg-bg-100 bg-cg-white-300 col-span-1 flex flex-col rounded-xl border p-5 md:col-span-2 md:row-start-1">
      <div className="mb-4 flex items-center gap-2">
        <Info size={14} className="text-cg-neutral-300" />
        <span className="text-[13px] font-semibold text-white">{t('generalInfo.title')}</span>
      </div>
      <div className="flex flex-1 flex-col gap-3">
        <div>
          <label htmlFor="flag-name" className={labelCls}>
            {t('generalInfo.name')}
          </label>
          <input
            id="flag-name"
            className={cn(
              inputCls,
              'focus-visible:ring-cg-indigo-300 focus-visible:ring-2'
            )}
            placeholder={t('generalInfo.namePlaceholder')}
            autoFocus
            {...register('name')}
          />
        </div>
        <div>
          <label htmlFor="flag-key" className={labelCls}>
            {t('generalInfo.key')}
          </label>
          <input
            id="flag-key"
            className={cn(
              inputCls,
              'font-mono',
              'focus-visible:ring-cg-indigo-300 focus-visible:ring-2'
            )}
            placeholder="beta-dashboard-access"
            value={displayKey}
            onChange={(e) => {
              setKeyTouched(true)
              setValue('key', e.target.value.toLowerCase().replace(/\s+/g, '-'))
            }}
          />
        </div>
        <div className="flex flex-1 flex-col">
          <label htmlFor="flag-description" className={labelCls}>
            {t('generalInfo.description')}
          </label>
          <textarea
            id="flag-description"
            className={cn(
              inputCls,
              'focus-visible:ring-cg-indigo-300 flex-1 resize-none focus-visible:ring-2'
            )}
            placeholder={t('generalInfo.descriptionPlaceholder')}
            {...register('description')}
          />
        </div>
      </div>
    </div>
  )
}
