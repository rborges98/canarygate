'use client'

import { useForm, Controller } from 'react-hook-form'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { authClient } from '@/services/auth/client'
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot
} from '@/components/ui/input-otp'

type Props = {
  email: string
}

type FormValues = {
  otp: string
}

const OTP_FETCH_OPTIONS = {
  retry: 0
} as const

export function VerifyForm({ email }: Props) {
  const t = useTranslations('auth')
  const router = useRouter()
  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting, isValid }
  } = useForm<FormValues>({ defaultValues: { otp: '' }, mode: 'onChange' })

  async function onSubmit({ otp }: FormValues) {
    const { error } = await authClient.signIn.emailOtp({
      email: email ?? '',
      otp,
      fetchOptions: OTP_FETCH_OPTIONS
    })
    if (error) {
      setError('otp', {
        message: error.message ?? t('verify.invalidCode')
      })
      return
    }
    router.push('/orgs')
  }

  async function handleResend() {
    if (!email) {
      return
    }

    await authClient.emailOtp.sendVerificationOtp({
      email,
      type: 'sign-in',
      fetchOptions: OTP_FETCH_OPTIONS
    })
  }

  return (
    <div className="flex w-full flex-col items-center text-center">
      <div className="bg-cg-indigo-800 border-cg-indigo-600 mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border text-2xl">
        ✉
      </div>

      <h2 className="mb-1 text-[20px] font-bold text-white">
        {t('verify.title')}
      </h2>
      <p id="verify-instruction" className="text-cg-neutral-300 mb-1 text-[12px]">
        {t('verify.sentTo')}
      </p>
      <p id="verify-email" className="text-cg-neutral-300 mb-6 font-sans text-[13px]">
        {email ?? t('verify.yourEmail')}
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="w-full">
        <Controller
          name="otp"
          control={control}
          rules={{ required: true, minLength: 6 }}
          render={({ field }) => (
            <InputOTP
              maxLength={6}
              value={field.value}
              onChange={field.onChange}
              disabled={isSubmitting}
              autoFocus
              containerClassName="w-full justify-center"
              aria-label={t('verify.codeAriaLabel')}
              aria-describedby="verify-instruction verify-email"
            >
              <InputOTPGroup>
                <InputOTPSlot index={0} />
                <InputOTPSlot index={1} />
                <InputOTPSlot index={2} />
                <InputOTPSlot index={3} />
                <InputOTPSlot index={4} />
                <InputOTPSlot index={5} />
              </InputOTPGroup>
            </InputOTP>
          )}
        />

        {errors.otp && (
          <p role="alert" className="text-cg-red-100 mt-3 text-[12px]">
            {errors.otp.message}
          </p>
        )}

        <div className="bg-cg-white-300 border-cg-bg-100 mt-6 mb-6 w-full rounded-lg border px-4 py-3">
          <p className="text-cg-neutral-400 font-sans text-[11px]">
            {t('verify.expiresIn', { minutes: 5 })}
          </p>
        </div>

        <button
          type="submit"
          disabled={!isValid || isSubmitting}
          className="border-cg-indigo-300 hover:bg-cg-indigo-300 bg-cg-indigo-400 mb-6 w-full rounded-lg border py-3 text-[13px] font-semibold transition duration-300 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? t('verify.verifying') : t('verify.submit')}
        </button>
      </form>

      <div className="border-cg-bg-100 w-full border-t pt-5">
        <button
          onClick={handleResend}
          disabled={isSubmitting}
          className="btn-ghost w-full text-[12px]"
        >
          {t('verify.resend')}
        </button>
      </div>
    </div>
  )
}
