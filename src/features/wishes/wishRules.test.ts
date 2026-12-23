import { describe, expect, it } from 'vitest'
import migrationSql from '../../../supabase/migrations/20261216170000_wishes.sql?raw'
import {
  WISH_MESSAGE_MAX,
  WISH_NAME_MAX,
  isHoneypotFilled,
  normalizeWish,
  validateWish,
} from './wishRules.ts'

describe('wish rules', () => {
  it('asks for a name and a wish', () => {
    expect(validateWish({ name: '  ', message: ' ', website: '' })).toEqual({
      name: 'Add your name.',
      message: 'Write a wish.',
    })
  })

  it('trims a valid wish and ignores the honeypot when it is empty', () => {
    expect(
      normalizeWish({
        name: '  A friend  ',
        message: '  With love  ',
        website: '   ',
      }),
    ).toEqual({
      name: 'A friend',
      message: 'With love',
    })
    expect(isHoneypotFilled({ name: 'A friend', message: 'With love', website: '  ' })).toBe(false)
  })

  it('rejects names and wishes outside the length limits', () => {
    const errors = validateWish({
      name: 'A'.repeat(WISH_NAME_MAX + 1),
      message: 'B'.repeat(WISH_MESSAGE_MAX + 1),
      website: '',
    })

    expect(errors.name).toMatch(/40/)
    expect(errors.message).toMatch(/500/)
    expect(normalizeWish({ name: 'A', message: 'B', website: '' })).toBeNull()
  })

  it('notices a filled honeypot', () => {
    expect(isHoneypotFilled({ name: 'A friend', message: 'With love', website: 'https://spam.test' })).toBe(
      true,
    )
  })
})

describe('wish migration', () => {
  it('keeps wishes private and forces new wishes to stay pending', () => {
    expect(migrationSql).toMatch(/enable row level security/i)
    expect(migrationSql).toMatch(/revoke all on table public\.wishes from anon, authenticated/i)
    expect(migrationSql).toMatch(/revoke all on table public\.wish_submit_log from anon, authenticated/i)
    expect(migrationSql).not.toMatch(/create policy/i)
    expect(migrationSql).toMatch(/'pending'/)
    expect(migrationSql).toMatch(/grant execute on function public\.submit_wish\(text, text, text\) to service_role/i)
    expect(migrationSql).toMatch(
      /revoke all on function public\.submit_wish\(text, text, text\) from public, anon, authenticated/i,
    )
  })
})
