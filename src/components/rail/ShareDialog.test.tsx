import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, screen } from '@testing-library/react'

import ShareDialog from '@/components/rail/ShareDialog.tsx'
import { getShareUrl } from '@/utils/share.ts'
import { renderInPanel } from '@/test/render.tsx'

vi.mock('@/utils/share.ts', () => ({ getShareUrl: vi.fn() }))

const URL = 'https://example.org/viewer?tido=abc'

async function openDialog() {
  renderInPanel(<ShareDialog open={true} onOpenChange={vi.fn()} />)
  // the link is generated when the dialog has opened
  return screen.findByDisplayValue(URL)
}

describe('ShareDialog', () => {
  beforeEach(() => {
    vi.mocked(getShareUrl).mockResolvedValue(URL)
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('shows the share link of the current view', async () => {
    const input = await openDialog()

    expect(screen.getByRole('dialog', { name: 'share_this_view' })).toBeInTheDocument()
    expect(input).toHaveAttribute('readonly')
  })

  it('copies the link with the clipboard api and confirms it for a while', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    await openDialog()
    vi.useFakeTimers()

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'copy_link' })) })

    expect(writeText).toHaveBeenCalledWith(URL)
    expect(screen.getByRole('button', { name: 'copied' })).toBeInTheDocument()

    act(() => vi.advanceTimersByTime(4000))
    expect(screen.getByRole('button', { name: 'copy_link' })).toBeInTheDocument()
  })

  it('selects the link and copies it with the copy command without the clipboard api', async () => {
    vi.stubGlobal('navigator', {})
    const execCommand = vi.fn().mockReturnValue(true)
    document.execCommand = execCommand
    const input = await openDialog() as HTMLInputElement
    const select = vi.spyOn(input, 'select')

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'copy_link' })) })

    expect(select).toHaveBeenCalled()
    expect(execCommand).toHaveBeenCalledWith('copy')
    expect(screen.getByRole('button', { name: 'copied' })).toBeInTheDocument()
  })

  it('does not confirm a copy that failed', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.stubGlobal('navigator', { clipboard: { writeText: vi.fn().mockRejectedValue(new Error('denied')) } })
    await openDialog()

    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'copy_link' })) })

    expect(screen.getByRole('button', { name: 'copy_link' })).toBeInTheDocument()
    expect(error).toHaveBeenCalled()
  })

  it('offers nothing to copy while the panels are not loaded', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(getShareUrl).mockRejectedValue(new Error('not loaded'))
    renderInPanel(<ShareDialog open={true} onOpenChange={vi.fn()} />)

    await vi.waitFor(() => expect(error).toHaveBeenCalled())
    expect(screen.getByRole('textbox', { name: 'share_this_view' })).toHaveValue('')
    expect(screen.getByRole('button', { name: 'copy_link' })).toBeDisabled()
  })
})
