import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { useRegister } from '../actions/queries'

const schema = z.object({
  username: z.string().trim().min(1, 'Username is required.').min(3, 'At least 3 characters.'),
  email: z.string().trim().min(1, 'Email is required.').pipe(z.email('Enter a valid email.')),
  password: z.string().min(1, 'Password is required.').min(8, 'At least 8 characters.'),
})

const inputClass = 'w-full border bg-white px-4 py-3 text-base text-gray-900 sm:text-sm focus:outline-none'
const inputState = (invalid: boolean) =>
  invalid ? 'border-primary focus:border-primary' : 'border-gray-200 focus:border-primary'
const labelClass = 'eyebrow mb-2 block text-gray-400'

export function RegisterForm({ onLogin }: { onLogin: () => void }) {
  const createAccount = useRegister()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { username: '', email: '', password: '' } })

  const onSubmit = handleSubmit((values) => createAccount.mutate(values))

  return (
    <form noValidate className="mt-6 space-y-5 sm:mt-8" onSubmit={onSubmit}>
      <div>
        <label htmlFor="register-username" className={labelClass}>
          Username
        </label>
        <input
          id="register-username"
          autoComplete="username"
          aria-invalid={!!errors.username}
          {...register('username')}
          className={`${inputClass} ${inputState(!!errors.username)}`}
        />
        {errors.username && <p className="mt-2 text-sm text-primary">{errors.username.message}</p>}
      </div>
      <div>
        <label htmlFor="register-email" className={labelClass}>
          Email
        </label>
        <input
          id="register-email"
          type="email"
          autoComplete="email"
          placeholder="lea.martin@company.com"
          aria-invalid={!!errors.email}
          {...register('email')}
          className={`${inputClass} ${inputState(!!errors.email)}`}
        />
        {errors.email && <p className="mt-2 text-sm text-primary">{errors.email.message}</p>}
      </div>
      <div>
        <label htmlFor="register-password" className={labelClass}>
          Password
        </label>
        <input
          id="register-password"
          type="password"
          autoComplete="new-password"
          aria-invalid={!!errors.password}
          {...register('password')}
          className={`${inputClass} ${inputState(!!errors.password)}`}
        />
        {errors.password ? (
          <p className="mt-2 text-sm text-primary">{errors.password.message}</p>
        ) : (
          <p className="mt-2 text-xs text-gray-500">At least 8 characters.</p>
        )}
      </div>

      {createAccount.error && (
        <p role="alert" className="border-l-2 border-primary bg-primary/5 p-3 text-sm text-primary">
          {createAccount.error.message}
        </p>
      )}
      <button
        type="submit"
        disabled={createAccount.isPending}
        className="w-full bg-primary px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black disabled:opacity-60"
      >
        {createAccount.isPending ? 'Creating account…' : 'Create account'}
      </button>
      <p className="text-center text-sm text-gray-500">
        Already have an account?{' '}
        <button type="button" onClick={onLogin} className="font-semibold text-primary hover:underline">
          Sign in
        </button>
      </p>
    </form>
  )
}
