import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { login, verifyCode } from '../services/authService'
import { useAuthActions } from '../stores/authStore'
import { paths } from '../routes/paths'

type AuthStep = 'login' | 'verify' | 'success'

export function LoginPage() {
  const navigate = useNavigate()
  const authActions = useAuthActions()
  const [step, setStep] = useState<AuthStep>('login')
  const [mobile, setMobile] = useState('')
  const [code, setCode] = useState('')
  const [receivedCode, setReceivedCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!/^09\d{9}$/.test(mobile)) {
      setError('شماره موبایل باید ۱۱ رقم و با ۰۹ شروع شود')
      return
    }

    setLoading(true)
    try {
      const result = await login(mobile)
      setReceivedCode(result.data.code)
      setStep('verify')
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'ورود ناموفق بود')
    } finally {
      setLoading(false)
    }
  }

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')

    if (!/^\d{5}$/.test(code)) {
      setError('کد تأیید باید ۵ رقم باشد')
      return
    }

    setLoading(true)
    try {
      const result = await verifyCode(mobile, code)
      authActions.setSession(result.data.user, result.data.accessToken)
      navigate(paths.pannel, { replace: true })
    } catch (caughtError) {
      setError(caughtError instanceof Error ? caughtError.message : 'تأیید ناموفق بود')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-4 py-8 md:px-8">
      <section className="mx-auto w-full max-w-md rounded-3xl bg-surface p-5 shadow-sm md:p-8">
        {step === 'login' ? (
          <>
            <div className="mb-8">
              <p className="mb-2 text-sm font-medium text-primary">پنل مدیریت</p>
              <h1 className="text-2xl font-bold text-text">ورود به حساب کاربری</h1>
              <p className="mt-2 text-sm leading-6 text-text-secondary">شماره موبایل خود را وارد کنید.</p>
            </div>
            <form className="space-y-5" onSubmit={handleLogin}>
              <Input
                id="mobile"
                name="mobile"
                label="شماره موبایل"
                type="tel"
                inputMode="numeric"
                placeholder="09123456789"
                value={mobile}
                onChange={(event) => setMobile(event.target.value)}
                error={error}
                required
                maxLength={11}
              />
              <Button type="submit" loading={loading}>دریافت کد ورود</Button>
            </form>
          </>
        ) : step === 'verify' ? (
          <>
            <div className="mb-6">
              <p className="mb-2 text-sm font-medium text-primary">تأیید شماره</p>
              <h1 className="text-2xl font-bold text-text">کد یکبار مصرف</h1>
              <p className="mt-2 text-sm leading-6 text-text-secondary">کد برای شماره {mobile} ارسال شد.</p>
            </div>

            {receivedCode ? (
              <Button
                variant="outline"
                label="استفاده از کد دریافتی"
                onClick={() => setCode(receivedCode)}
                className="mb-5 h-auto min-h-16 border-primary/20 bg-light-blue px-4 py-3"
              >
                <span className="flex flex-col items-center">
                  <span className="text-sm text-text-secondary">کد دریافتی - برای وارد کردن کلیک کنید</span>
                  <span className="mt-1 text-2xl font-bold tracking-[0.35em] text-primary">{receivedCode}</span>
                </span>
              </Button>
            ) : null}

            <form className="space-y-5" onSubmit={handleVerify}>
              <Input
                id="code"
                name="code"
                label="کد تأیید"
                type="text"
                inputMode="numeric"
                placeholder="------"
                value={code}
                onChange={(event) => setCode(event.target.value.replace(/\D/g, '').slice(0, 5))}
                error={error}
                required
                maxLength={5}
                className="text-center text-xl tracking-[0.45em]"
              />
              <Button type="submit" loading={loading}>تأیید و ورود</Button>
              <Button
                variant="outline"
                label="تغییر شماره موبایل"
                onClick={() => {
                  setError('')
                  setCode('')
                  setStep('login')
                }}
                className="border-transparent"
              >
                تغییر شماره موبایل
              </Button>
            </form>
          </>
        ) : (
          <div className="py-8 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-success/10 text-3xl text-success">✓</div>
            <h1 className="text-2xl font-bold text-text">ورود موفقیت‌آمیز بود</h1>
            <p className="mt-3 text-sm text-text-secondary">به پنل مدیریت خوش آمدید.</p>
          </div>
        )}
      </section>
    </main>
  )
}
