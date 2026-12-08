import { describe, expect, it, vi } from 'vitest'
import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import ItemLabel from '@/components/panel/header/ItemLabel.tsx'
import { createPanelState, renderInPanel } from '@/test/render.tsx'

const panel = { panelState: createPanelState({ item: { id: 'item-2', division: 'page' } as Item }) }
const options = [
  { id: 'item-1', label: 'Page 1' },
  { id: 'item-2', label: 'Page 2' },
]

describe('ItemLabel', () => {
  it('names the division of the current item', () => {
    renderInPanel(<ItemLabel options={options} />, { panel })
    expect(screen.getByRole('button', { name: 'page' })).toBeInTheDocument()
  })

  it('falls back to "unknown" without an item', () => {
    renderInPanel(<ItemLabel options={options} />)
    expect(screen.getByRole('button', { name: 'unknown' })).toBeInTheDocument()
  })

  it('offers no dropdown when there is nothing to choose from', () => {
    renderInPanel(<ItemLabel options={[options[0]]} />, { panel })

    const button = screen.getByRole('button', { name: 'page' })
    expect(button).toHaveAttribute('aria-disabled', 'true')
    expect(button).not.toHaveAttribute('aria-haspopup')
  })

  it('asks to open the dropdown when clicked', async () => {
    const user = userEvent.setup()
    const setShowDropdown = vi.fn()
    renderInPanel(<ItemLabel options={options} setShowDropdown={setShowDropdown} />, { panel })

    await user.click(screen.getByRole('button', { name: 'page' }))
    expect(setShowDropdown).toHaveBeenCalledWith(true)
  })

  it('lists the items, the current one marked, and selects one', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    renderInPanel(<ItemLabel options={options} showDropdown onSelect={onSelect} />, { panel })

    const items = screen.getAllByRole('menuitem')
    expect(items.map(item => item.textContent?.trim())).toEqual(['Page 1', 'Page 2'])
    expect(items[1]).toHaveClass('text-primary')
    expect(items[0]).not.toHaveClass('text-primary')

    await user.click(items[0])
    expect(onSelect).toHaveBeenCalledWith('item-1')
  })

  it('reports the dropdown closing', async () => {
    const user = userEvent.setup()
    const setShowDropdown = vi.fn()
    const onDropdownClose = vi.fn()
    renderInPanel(<ItemLabel options={options} showDropdown setShowDropdown={setShowDropdown} onDropdownClose={onDropdownClose} />, { panel })

    await user.keyboard('{Escape}')

    expect(setShowDropdown).toHaveBeenCalledWith(false)
    expect(onDropdownClose).toHaveBeenCalled()
  })

  it('works without the optional callbacks', async () => {
    const user = userEvent.setup()
    renderInPanel(<ItemLabel options={options} showDropdown />, { panel })

    await user.click(screen.getAllByRole('menuitem')[0])
    await user.keyboard('{Escape}')
  })
})
