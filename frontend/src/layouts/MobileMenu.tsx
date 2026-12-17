import { X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { SidebarNav } from './SidebarNav'

/** The width where Tailwind's "lg" starts and the normal sidebar appears. */
const DESKTOP_QUERY = '(min-width: 64rem)'

interface MobileMenuProps {
  onClose: () => void
}

/** Render it only while open. The native dialog element keeps focus inside and closes on Escape. */
export function MobileMenu({ onClose }: MobileMenuProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    const desktop = window.matchMedia(DESKTOP_QUERY)
    const close = () => dialog?.close()

    dialog?.showModal()
    desktop.addEventListener('change', close)

    return () => {
      desktop.removeEventListener('change', close)
      close()
    }
  }, [])

  return (
    <dialog
      ref={dialogRef}
      aria-label="Menu"
      onClose={(event) => {
        // The close event arrives late. StrictMode has already opened the dialog again by then.
        if (!event.currentTarget.open) {
          onClose()
        }
      }}
      onClick={(event) => {
        // The content covers the whole dialog, so only a click on the backdrop has the dialog as target.
        if (event.target === event.currentTarget) {
          event.currentTarget.close()
        }
      }}
      className="h-dvh max-h-none w-72 max-w-[85vw] bg-surface text-ink transition-transform duration-200 backdrop:bg-ink/50 motion-reduce:transition-none starting:open:-translate-x-full"
    >
      <div className="flex h-full flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-line pr-2 pl-6">
          <p className="font-semibold text-brand">Task Manager</p>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => dialogRef.current?.close()}
            className="flex size-11 cursor-pointer items-center justify-center rounded-md hover:bg-canvas"
          >
            <X aria-hidden className="size-5" />
          </button>
        </div>
        <SidebarNav />
      </div>
    </dialog>
  )
}
