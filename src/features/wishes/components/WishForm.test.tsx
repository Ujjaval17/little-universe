import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { WishForm } from './WishForm.tsx'

describe('wish form', () => {
  it('shows field errors and does not claim the wish was sent', () => {
    render(<WishForm />)

    fireEvent.click(screen.getByRole('button', { name: 'Send the wish' }))

    expect(screen.getByText('Add your name.')).toBeInTheDocument()
    expect(screen.getByText('Write a wish.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'The wish is received.' })).not.toBeInTheDocument()
  })

  it('explains that wishes cannot be sent before the space is connected', async () => {
    render(<WishForm />)

    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'A friend' } })
    fireEvent.change(screen.getByLabelText('Your wish'), { target: { value: 'With love' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send the wish' }))

    expect(
      await screen.findByText('Wishes cannot be sent until this space is connected.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Send the wish' })).toBeEnabled()
  })

  it('thanks the guest after a wish is accepted', async () => {
    render(<WishForm submit={async () => ({ status: 'sent' })} />)

    fireEvent.change(screen.getByLabelText('Your name'), { target: { value: 'A friend' } })
    fireEvent.change(screen.getByLabelText('Your wish'), { target: { value: 'With love' } })
    fireEvent.click(screen.getByRole('button', { name: 'Send the wish' }))

    expect(await screen.findByRole('heading', { name: 'The wish is received.' })).toBeInTheDocument()
    expect(screen.getByText('Thank you. It will be read before it is shared.')).toBeInTheDocument()
  })
})
