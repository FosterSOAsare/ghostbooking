import { AnimatePresence, motion } from 'motion/react'
import { QRCodeSVG } from 'qrcode.react'
import { useEffect, useRef } from 'react'

export interface QrSpace {
  /** The code holds the building's id, the floor's level and the name: a name is only unique on its floor. */
  buildingId: number
  level: number
  name: string
  /** "Desk D-13" or "Room Atlas". */
  label: string
  /** "Euralille Tower · Floor 3". */
  location: string
}

interface Props {
  space: QrSpace | null
  onClose: () => void
}

/** The page a QR code opens: the check-in page for that space. */
const checkInUrl = ({ buildingId, level, name }: QrSpace) =>
  `${window.location.origin}/check-in/${buildingId}/${level}/${encodeURIComponent(name)}`

/** Shows the QR code for one space, ready to download and print on a sticker. */
export function QrModal({ space, onClose }: Props) {
  useEffect(() => {
    if (!space) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [space, onClose])

  return (
    <AnimatePresence>
      {space && (
        <motion.div
          key="qr-modal"
          className="fixed inset-0 z-[60] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-black/40" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-title"
            className="relative max-h-full w-full max-w-md overflow-y-auto bg-white p-4 sm:p-8 shadow-xl md:p-10"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
          >
            <span className="absolute left-0 top-0 h-1 w-full bg-primary" />
            <Content key={checkInUrl(space)} space={space} onClose={onClose} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function Content({ space, onClose }: { space: QrSpace; onClose: () => void }) {
  const svgRef = useRef<SVGSVGElement>(null)
  const url = checkInUrl(space)

  // The downloaded file is the whole sticker, not just the code, so each one says which space it is for.
  function download() {
    if (!svgRef.current) return
    const ns = 'http://www.w3.org/2000/svg'
    const qrSize = 208
    const pad = 24
    const width = qrSize + pad * 2
    const height = qrSize + pad * 2 + 54
    const el = (tag: string, attrs: Record<string, string | number>, text?: string) => {
      const node = document.createElementNS(ns, tag)
      for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v))
      if (text) node.textContent = text
      return node
    }

    const sticker = el('svg', { xmlns: ns, width, height, viewBox: `0 0 ${width} ${height}` })
    sticker.append(el('rect', { x: 0.5, y: 0.5, width: width - 1, height: height - 1, fill: '#ffffff', stroke: '#e5e7eb' }))
    const qr = svgRef.current.cloneNode(true) as SVGSVGElement
    qr.setAttribute('x', String(pad))
    qr.setAttribute('y', String(pad))
    sticker.append(qr)
    const middle = { x: width / 2, 'text-anchor': 'middle' }
    const textTop = pad + qrSize
    sticker.append(
      el('text', { ...middle, y: textTop + 34, 'font-family': 'Marcellus, Georgia, serif', 'font-size': 22, fill: '#111827' }, space.label),
      el('text', { ...middle, y: textTop + 54, 'font-family': 'Manrope, Arial, sans-serif', 'font-size': 11, fill: '#4b5563' }, space.location),
    )

    const blob = new Blob([new XMLSerializer().serializeToString(sticker)], { type: 'image/svg+xml' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `qr-${space.buildingId}-${space.level}-${space.name}.svg`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow text-gray-500">QR code</p>
          <h2 id="qr-title" className="mt-2 text-3xl">
            {space.label}
          </h2>
          <p className="mt-2 text-sm text-gray-600">{space.location}</p>
        </div>
        <button type="button" onClick={onClose} className="eyebrow text-gray-400 hover:text-primary" aria-label="Close">
          ✕
        </button>
      </div>

      {/* The sticker: what gets printed and stuck on the desk */}
      <motion.div
        className="mx-auto mt-6 flex w-fit flex-col items-center border border-gray-200 p-4 sm:mt-8 sm:p-6"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1, type: 'spring', stiffness: 300, damping: 22 }}
      >
        <QRCodeSVG ref={svgRef} value={url} size={208} level="M" marginSize={1} title={`Check in to ${space.label}`} />
        <p className="mt-4 font-marcellus text-xl text-gray-900">{space.label}</p>
        <p className="mt-1 text-xs text-gray-600">{space.location}</p>
      </motion.div>

      <p className="mt-6 break-all text-center font-mono text-xs text-gray-500">{url}</p>

      <div className="mt-6 flex gap-3 sm:mt-8">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 border border-gray-300 px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-gray-700 transition-colors hover:border-primary hover:text-primary"
        >
          Close
        </button>
        <button
          type="button"
          onClick={download}
          className="flex-[2] bg-primary px-6 py-4 text-[11px] font-bold uppercase tracking-widest text-white transition-colors hover:bg-black"
        >
          Download SVG
        </button>
      </div>
    </>
  )
}
