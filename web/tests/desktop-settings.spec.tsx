import { render } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import SettingsReturnTracker from '@/components/settings/SettingsReturnTracker'

const router = { push: vi.fn() }
let pathname = '/chat'
vi.mock('next/navigation', () => ({
  usePathname: () => pathname,
  useRouter: () => router,
  useSearchParams: () => new URLSearchParams(),
}))

it('opens Settings via client navigation and leaves the current settings section alone', () => {
  const { rerender, unmount } = render(<SettingsReturnTracker />)
  const open = () => window.dispatchEvent(new Event('deeptutor:open-settings', { cancelable: true }))
  const dialog = document.createElement('div')
  dialog.setAttribute('aria-modal', 'true')
  document.body.append(dialog)
  expect(open()).toBe(false)
  expect(router.push).not.toHaveBeenCalled()
  dialog.remove()
  expect(open()).toBe(false)
  expect(router.push).toHaveBeenCalledWith('/settings')
  for (pathname of ['/settings', '/settings/appearance', '/login', '/register']) {
    rerender(<SettingsReturnTracker />)
    open()
  }
  pathname = '/chat'
  rerender(<SettingsReturnTracker />)
  unmount()
  open()
  expect(router.push).toHaveBeenCalledTimes(1)
})
