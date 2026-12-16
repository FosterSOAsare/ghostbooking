import { LoaderCircle, RotateCw } from 'lucide-react'
import { motion } from 'motion/react'

const box = 'flex min-h-80 flex-col items-center justify-center gap-4 border border-dashed border-gray-200 bg-white/60 p-4 sm:p-8 text-center'

/** Shown while a query loads. Fades in after a moment, so fast loads don't flash it. */
export function Loading({ label }: { label: string }) {
  return (
    <motion.div
      role="status"
      className={box}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ delay: 0.2, duration: 0.3 }}
    >
      <LoaderCircle className="h-7 w-7 animate-spin text-primary" strokeWidth={1.6} aria-hidden="true" />
      <p className="eyebrow text-gray-400">{label}…</p>
    </motion.div>
  )
}

/** Shown when a query fails, with the server's message and a way to try again. */
export function LoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <motion.div role="alert" className={box} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <p className="text-sm text-gray-600">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="flex cursor-pointer items-center gap-2 border border-gray-300 px-5 py-2.5 text-[10px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:bg-primary hover:text-white"
      >
        <RotateCw className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
        Try again
      </button>
    </motion.div>
  )
}
