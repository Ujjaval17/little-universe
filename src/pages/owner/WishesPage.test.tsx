import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { OwnerWish } from '@/features/wishes/loadOwnerWishes.ts'
import { letterTiming } from '@/features/wishes/reading/letterSequence.ts'
import { WishesPage } from './WishesPage.tsx'

const firstWish: OwnerWish = {
  id: '6d8c2c4e-6b1a-4f0e-9c1d-1a2b3c4d5e6f',
  senderName: 'Test',
  message: 'Hello there',
  status: 'pending',
  createdAt: '2026-12-17T07:30:00.000Z',
}

const olderWish: OwnerWish = {
  id: '7e9d3d5f-7c2b-401f-8d2e-2b3c4d5e6f70',
  senderName: 'Older',
  message: 'A longer note\nwith a line break and a 💌',
  status: 'approved',
  createdAt: '2026-12-16T07:30:00.000Z',
}

afterEach(() => {
  vi.useRealTimers()
})

describe('wishes page', () => {
  it('reads one wish as a letter, newest first', async () => {
    render(<WishesPage reducedMotion load={async () => ({ status: 'ready', wishes: [firstWish] })} />)

    expect(await screen.findByRole('heading', { name: 'Test' })).toBeInTheDocument()
    expect(screen.getByTestId('wish-message')).toHaveTextContent('Hello there')
    expect(screen.queryByText(/Waiting to be read/)).not.toBeInTheDocument()
    expect(screen.queryByText(/17 Dec 2026/)).not.toBeInTheDocument()
    expect(screen.getByText('01 of 01')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Next wish' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Previous wish' })).not.toBeInTheDocument()
    expect(screen.queryByTestId('letter-confetti')).not.toBeInTheDocument()
  })

  it('auto-advances 4 seconds after a wish finishes writing and stops on the last wish', async () => {
    vi.useFakeTimers()
    render(
      <WishesPage load={async () => ({ status: 'ready', wishes: [firstWish, olderWish] })} />,
    )

    await act(async () => {
      await Promise.resolve()
    })
    expect(screen.getByRole('heading', { name: 'Test' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Show the whole letter' }))
    expect(screen.getByTestId('letter-stage')).toHaveAttribute('data-phase', 'complete')

    act(() => {
      vi.advanceTimersByTime(letterTiming.autoAdvanceMs - 1)
    })
    expect(screen.getByRole('heading', { name: 'Test' })).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(screen.getByRole('heading', { name: 'Older' })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Show the whole letter' }))
    act(() => {
      vi.advanceTimersByTime(letterTiming.autoAdvanceMs * 2)
    })
    expect(screen.getByRole('heading', { name: 'Older' })).toBeInTheDocument()
  })

  it('moves between letters and keeps the original message', async () => {
    render(
      <WishesPage
        reducedMotion
        load={async () => ({ status: 'ready', wishes: [firstWish, olderWish] })}
      />,
    )

    expect(await screen.findByRole('heading', { name: 'Test' })).toBeInTheDocument()
    expect(screen.getByText('01 of 02')).toBeInTheDocument()
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Next wish' })).toBeEnabled()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Next wish' }))
    expect(screen.getByRole('heading', { name: 'Older' })).toBeInTheDocument()
    expect(screen.getByTestId('wish-message').textContent).toBe(olderWish.message)
    expect(screen.getByText('02 of 02')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next wish' })).toBeDisabled()
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Previous wish' })).toBeEnabled()
    })

    fireEvent.click(screen.getByRole('button', { name: 'Previous wish' }))
    expect(screen.getByRole('heading', { name: 'Test' })).toBeInTheDocument()
    expect(screen.getByTestId('wish-message')).toHaveTextContent('Hello there')
  })

  it('keeps navigation locked until the letter animation finishes', async () => {
    render(
      <WishesPage load={async () => ({ status: 'ready', wishes: [firstWish, olderWish] })} />,
    )

    expect(await screen.findByRole('button', { name: 'Next wish' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Previous wish' })).toBeDisabled()
  })

  it('skips the handwriting and then celebrates', async () => {
    render(<WishesPage load={async () => ({ status: 'ready', wishes: [firstWish] })} />)

    fireEvent.click(await screen.findByRole('button', { name: 'Show the whole letter' }))

    expect(screen.getByTestId('letter-stage')).toHaveAttribute('data-phase', 'complete')
    expect(screen.getByTestId('wish-message').textContent).toBe('Hello there')
    expect(screen.getByTestId('letter-confetti')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Show the whole letter' })).not.toBeInTheDocument()
  })

  it('preserves a long wish exactly', async () => {
    const message = `${'A carefully written wish. '.repeat(20)}Café — “hello” & <3>`
    render(
      <WishesPage
        reducedMotion
        load={async () => ({
          status: 'ready',
          wishes: [{ ...firstWish, message }],
        })}
      />,
    )

    expect(await screen.findByTestId('wish-message')).toHaveProperty('textContent', message)
  })

  it('shows a closed envelope when there are no wishes', async () => {
    render(<WishesPage load={async () => ({ status: 'empty' })} />)

    expect(await screen.findByText('No wishes yet.')).toBeInTheDocument()
    expect(screen.getByTestId('letter-envelope')).toBeInTheDocument()
    expect(screen.getByTestId('letter-stage')).toHaveAttribute('data-phase', 'resting')
  })

  it('does not claim the list is empty when wishes are private', async () => {
    render(<WishesPage load={async () => ({ status: 'private' })} />)

    expect(
      await screen.findByText('Wishes stay hidden until this sign-in is allowed to read them.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('No wishes yet.')).not.toBeInTheDocument()
  })
})
