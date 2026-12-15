import type { ReactNode } from 'react'
import { Link } from 'react-router'

interface Props {
  /** Shown very large: what was looked for. */
  figure: ReactNode
  title: string
  text: ReactNode
}

const button = 'px-8 py-4 text-center text-[11px] font-bold uppercase tracking-widest transition-colors'

/** Something that isn't there, and the ways back. Fills the screen below the header. */
export function NotFound({ figure, title, text }: Props) {
  return (
    <main className="mx-auto flex min-h-[calc(100dvh-4.375rem)] max-w-5xl flex-col items-center justify-center p-4 text-center sm:px-6 sm:py-10">
      <p className="font-marcellus text-[clamp(5rem,24vw,17rem)] leading-none text-gray-900">{figure}</p>
      <h1 className="mt-10 text-3xl md:mt-12 md:text-5xl">{title}</h1>
      <p className="mt-4 max-w-md text-base leading-relaxed text-gray-600">{text}</p>
      <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:flex-row">
        <Link to="/map" className={`${button} bg-primary text-white hover:bg-black`}>
          Open the map
        </Link>
        <Link to="/bookings" className={`${button} border border-gray-300 text-gray-700 hover:border-primary hover:text-primary`}>
          See bookings
        </Link>
      </div>
    </main>
  )
}
