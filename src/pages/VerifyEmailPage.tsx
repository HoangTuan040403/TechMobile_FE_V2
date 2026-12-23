import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { authService } from '@/services/auth.service'
import ResendVerifyForm from '@/components/auth/ResendVerifyForm'

type Status = 'loading' | 'success' | 'error'

export default function VerifyEmailPage() {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')
  const [status, setStatus] = useState<Status>(token ? 'loading' : 'error')
  const requestRef = useRef<Promise<void> | null>(null)

  useEffect(() => {
    if (!token) return
    requestRef.current ??= authService.verifyEmail(token)
    requestRef.current
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
  }, [token])

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="surface-card w-full max-w-md rounded-2xl border p-8 text-center shadow-theme-md">
        <h1 className="text-title-sm font-bold text-heading">{t('auth.verifyTitle')}</h1>
        <p role="status" className="mt-3 text-sm text-muted">
        {status === 'error' && <ResendVerifyForm />}
          {t(`auth.verify_${status}`)}
        </p>
        {status !== 'loading' && (
          <Link to="/login" className="mt-6 inline-block font-medium text-brand-500 hover:text-brand-600">
            {t('auth.loginCta')}
          </Link>
        )}
      </div>
    </div>
  )
}
