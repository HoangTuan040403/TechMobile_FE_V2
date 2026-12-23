import { useState, type SubmitEvent, type InputHTMLAttributes, type ComponentProps } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ApiError } from '@/services/apiClient'
import { authService } from '@/services/auth.service'
import IconBase from '@/components/ui/IconBase'
import { useUiStore } from '@/stores/ui'
import logo from '@/assets/logo/logo.png'

const inputCls =
  'h-11 w-full rounded-lg border border-themed bg-gray-50 pl-10 text-sm text-body outline-none focus:border-brand-300 focus-ring dark:bg-gray-900'

function EyeIcon({ off }: { off: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M3 3l18 18" />}
    </svg>
  )
}

interface FormFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  icon: ComponentProps<typeof IconBase>['name']
}

function FormField({ id, label, icon, type, ...inputProps }: FormFieldProps) {
  const { t } = useTranslation()
  const [visible, setVisible] = useState(false)
  const isPassword = type === 'password'

  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-heading">{label}</label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
          <IconBase name={icon} size={18} />
        </span>
        <input
          id={id}
          name={id}
          type={isPassword && visible ? 'text' : type}
          className={`${inputCls} ${isPassword ? 'pr-11' : 'pr-3'}`}
          {...inputProps}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={t(visible ? 'auth.hidePassword' : 'auth.showPassword')}
            className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 focus-ring dark:hover:text-gray-300"
          >
            <EyeIcon off={!visible} />
          </button>
        )}
      </div>
    </div>
  )
}

const initialForm = { name: '', email: '', phone: '', password: '', confirm: '' }

export default function RegisterPage() {
  const { t } = useTranslation()
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const notify = useUiStore((s) => s.notifySuccess)
  const navigate = useNavigate()

  const bind = (key: keyof typeof initialForm) => ({
    id: key,
    value: form[key],
    onChange: (e: { target: { value: string } }) =>
      setForm((prev) => ({ ...prev, [key]: e.target.value })),
  })

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setError('')

    if (form.password !== form.confirm) {
      setError(t('auth.passwordMismatch'))
      return
    }

    const phone = form.phone.trim()

    setLoading(true)
    try {
      await authService.register({
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        ...(phone && { phone }),
      })
      notify(t('auth.registerSuccess'))
      navigate('/login')
    } catch (err) {
      if (err instanceof ApiError && err.status < 500 && err.message) {
        setError(err.message)
      } else {
        setError(t('auth.registerError'))
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-50 via-white to-brand-100 px-4 py-10 dark:from-gray-900 dark:via-gray-dark dark:to-gray-900">
      <div className="w-full max-w-md">
        <div className="mb-6 flex flex-col items-center">
          <Link to="/" className="flex h-14 w-14 items-center justify-center">
            <img src={logo} alt="Tech Mobile" className="h-full w-full object-contain" />
          </Link>
          <h1 className="mt-5 text-title-sm font-bold text-heading">{t('auth.registerTitle')}</h1>
          <p className="mt-2 text-sm text-muted">{t('auth.registerSubtitle')}</p>
        </div>

        <div className="surface-card rounded-2xl border p-6 shadow-theme-md md:p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <FormField {...bind('name')} label={t('auth.name')} placeholder={t('auth.namePlaceholder')} icon="user" type="text" autoComplete="name" required />
            <FormField {...bind('email')} label={t('auth.email')} placeholder={t('auth.emailPlaceholder')} icon="mail" type="email" autoComplete="email" required />
            <FormField {...bind('phone')} label={t('auth.phone')} placeholder={t('auth.phonePlaceholder')} icon="phone" type="tel" autoComplete="tel" />
            <FormField {...bind('password')} label={t('auth.password')} placeholder={t('auth.passwordPlaceholder')} icon="lock" type="password" autoComplete="new-password" required />
            <FormField {...bind('confirm')} label={t('auth.confirmPassword')} placeholder={t('auth.confirmPasswordPlaceholder')} icon="lock" type="password" autoComplete="new-password" required />

            <button
              type="submit"
              disabled={loading}
              className="flex h-11 w-full items-center justify-center rounded-lg bg-brand-500 text-sm font-medium text-white shadow-theme-xs transition hover:bg-brand-600 focus-ring disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  {t('auth.registering')}
                </span>
              ) : (
                t('auth.registerCta')
              )}
            </button>

            {error && (
              <p role="alert" className="rounded-lg bg-error-50 px-4 py-2 text-center text-sm text-error-600 dark:bg-error-500/15 dark:text-error-500">
                {error}
              </p>
            )}
          </form>
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          {t('auth.hasAccount')}{' '}
          <Link to="/login" className="font-medium text-brand-500 hover:text-brand-600">
            {t('auth.loginCta')}
          </Link>
        </p>
      </div>
    </div>
  )
}
