import { useState, type SubmitEvent} from 'react'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/services/apiClient'
import { authService } from '@/services/auth.service'

export default function ResendVerifyForm() {
  const { t } = useTranslation()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>)  {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await authService.resendVerifyEmail(email.trim())
      setSent(true)
    } catch (err) {
      if (err instanceof ApiError && err.status < 500 && err.message) {
        setError(err.message)
      } else {
        setError(t('auth.resendError'))
      }
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return <p role="status" className="mt-6 text-sm text-body">{t('auth.resendSuccess')}</p>
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-3">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder={t('auth.email')}
        aria-label={t('auth.email')}
        className="h-11 w-full rounded-lg border border-themed bg-gray-50 px-3 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900"
      />
      <button
        type="submit"
        disabled={loading}
        className="h-11 w-full rounded-lg bg-brand-500 text-sm font-medium text-white transition hover:bg-brand-600 focus-ring disabled:opacity-60"
      >
        {loading ? t('auth.resending') : t('auth.resendCta')}
      </button>
      {error && <p role="alert" className="text-sm text-error-600">{error}</p>}
    </form>
  )
}
