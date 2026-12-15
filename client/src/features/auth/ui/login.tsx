import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useLogin } from '../actions/queries'

const schema = z.object({
  username: z.string().trim().min(1, 'Username is required.'),
  password: z.string().min(1, 'Password is required.'),
})

const inputClass = 'w-full border bg-white px-4 py-3 text-base text-gray-900 sm:text-sm focus:outline-none'
const inputState = (invalid: boolean) =>
  invalid ? 'border-primary focus:border-primary' : 'border-gray-200 focus:border-primary'
const labelClass = 'eyebrow mb-2 block text-gray-400'

export function LoginForm({ onRegister }: { onRegister: () => void }) {
  // use login for request
  const login = useLogin()

  // Form validation 
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { username: '', password: '' } })

  const onSubmit = handleSubmit((values) => login.mutate(values))

  return (
    <form noValidate className="mt-6 space-y-5 sm:mt-8" onSubmit={onSubmit}>
      <div>
        <label htmlFor="login-username" className={labelClass}>
          Username
        </label>
        <input
          id="login-username"
          autoComplete="username"
          aria-invalid={!!errors.username}
          {...register('username')}
          className={`${inputClass} ${inputState(!!errors.username)}`}
        />
        {errors.username && <p className="mt-2 text-sm text-primary">{errors.username.message}</p>}
      </div>
      <div>
        <label htmlFor="login-password" className={labelClass}>
          Password
        </label>
        <input
          id="login-password"
          type="password"
          autoComplete="current-password"
          aria-invalid={!!errors.password}
          {...register('password')}
          className={`${inputClass} ${inputState(!!errors.password)}`}
        />
        {errors.password && <p className="mt-2 text-sm text-primary">{errors.password.message}</p>}
      </div>

      {login.error && (
        <p role="alert" className="border-l-2 border-primary bg-primary/5 p-3 text-sm text-primary">
          {login.error.message}
        </p>
      )}
      <button
        type="submit"
        disabled={login.isPending}
        className="w-full bg-primary px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black disabled:opacity-60"
      >
        {login.isPending ? 'Signing in…' : 'Sign in'}
      </button>
      <p className="text-center text-sm text-gray-500">
        No account yet?{' '}
        <button type="button" onClick={onRegister} className="font-semibold text-primary hover:underline">
          Create one
        </button>
      </p>
    </form>
  )
}
