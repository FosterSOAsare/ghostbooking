import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import type { User } from './modal'

const schema = z.object({
  username: z.string().trim().min(1, 'Username is required.'),
  password: z.string().min(1, 'Password is required.'),
})

const inputClass = 'w-full border bg-white px-4 py-3 text-sm text-gray-900 focus:outline-none'
const inputState = (invalid: boolean) =>
  invalid ? 'border-primary focus:border-primary' : 'border-gray-200 focus:border-primary'
const labelClass = 'eyebrow mb-2 block text-gray-400'

export function LoginForm({ onSignedIn, onRegister }: { onSignedIn: (user: User) => void; onRegister: () => void }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { username: '', password: '' } })

  return (
    // No server yet: any username and password are accepted.
    <form noValidate className="mt-8 space-y-5" onSubmit={handleSubmit(({ username }) => onSignedIn({ username }))}>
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

      <button
        type="submit"
        className="w-full bg-primary px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
      >
        Sign in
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
