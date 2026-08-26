'use client'

import { usePathname } from 'next/navigation'

// App Router re-mounts this on every navigation, so the `.page-enter`
// animation replays — giving a smooth fade/slide between pages. Keyed by
// pathname so query-string changes (e.g. ?message=) also re-trigger it.
export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <div key={pathname} className="page-enter">
      {children}
    </div>
  )
}
