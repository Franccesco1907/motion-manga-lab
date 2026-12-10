import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { SharePanel } from './SharePanel'
import { shareClient } from './share-client'
import type { LocalSnapshot } from '../local-projects/contracts'
import type { OwnerShare } from './contracts'

const token = 'a'.repeat(43)
const snapshot: LocalSnapshot = { id: '35bfe329-e084-4635-8a28-bd6db6b7e0cc', chapterId: '3f43dcac-463f-4d71-866a-6e242a0753bc', name: 'Chapter', revision: 2, createdAt: '2026-10-05T00:00:00Z', pages: [] }
const share: OwnerShare = { id: '96e8c7f9-63c2-4708-9617-c8866d37d244', snapshotId: snapshot.id, snapshotRevision: 2, name: snapshot.name, createdAt: snapshot.createdAt, revision: 0, rightsConfirmed: true, rightsConfirmedAt: snapshot.createdAt, attribution: '' }
afterEach(cleanup)

it('requires explicit review, copies only a real newly created link and withdraws it', async () => {
  const client = { ...shareClient, list: vi.fn().mockResolvedValue([]), create: vi.fn().mockResolvedValue({ share, token, path: `/read/${token}` }), withdraw: vi.fn().mockResolvedValue(undefined) }
  const user = userEvent.setup()
  const clipboard = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined)
  render(<SharePanel snapshot={snapshot} client={client} />)
  await screen.findByText('No active guest link for this snapshot.')
  expect(screen.getByRole('button', { name: 'Share reviewed snapshot' })).toBeDisabled()
  await user.click(screen.getByLabelText('I approve unlisted guest reading of this reviewed snapshot.'))
  expect(screen.getByRole('button', { name: 'Share reviewed snapshot' })).toBeDisabled()
  await user.click(screen.getByLabelText('I confirm I have permission to share this content.'))
  await user.type(screen.getByLabelText('Attribution (optional)'), 'Artist credit')
  await user.click(screen.getByRole('button', { name: 'Share reviewed snapshot' }))
  await user.click(await screen.findByRole('button', { name: 'Copy new guest link' }))
  expect(client.create).toHaveBeenCalledWith(snapshot, { rightsConfirmed: true, attribution: 'Artist credit' })
  expect(clipboard).toHaveBeenCalledWith(`${location.origin}/read/${token}`)
  await user.click(screen.getByRole('button', { name: 'Withdraw guest link' }))
  expect(await screen.findByText('Guest link withdrawn. Future guest requests are blocked.')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Copy new guest link' })).not.toBeInTheDocument()
})

it('never reconstructs a raw link from persisted hash-only metadata', async () => {
  const client = { ...shareClient, list: vi.fn().mockResolvedValue([share]) }
  render(<SharePanel snapshot={snapshot} client={client} />)
  expect(await screen.findByText(/not stored and cannot be reconstructed/)).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Copy new guest link' })).not.toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Replace guest link' })).toBeDisabled()
})

it('shows a backend permission rejection without creating a link or inventing approval', async () => {
  const client = { ...shareClient, list: vi.fn().mockResolvedValue([]), create: vi.fn().mockRejectedValue(new Error('Confirm permission to share this content.')) }
  render(<SharePanel snapshot={snapshot} client={client} />)
  await screen.findByText('No active guest link for this snapshot.')
  await userEvent.click(screen.getByLabelText('I approve unlisted guest reading of this reviewed snapshot.'))
  await userEvent.click(screen.getByLabelText('I confirm I have permission to share this content.'))
  await userEvent.click(screen.getByRole('button', { name: 'Share reviewed snapshot' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Confirm permission')
  expect(screen.queryByRole('button', { name: 'Copy new guest link' })).not.toBeInTheDocument()
})

it('shows the whole new guest link in a read-only field that wraps instead of cutting the token', async () => {
  const client = { ...shareClient, list: vi.fn().mockResolvedValue([]), create: vi.fn().mockResolvedValue({ share, token, path: `/read/${token}` }) }
  const user = userEvent.setup()
  render(<SharePanel snapshot={snapshot} client={client} />)
  await screen.findByText('No active guest link for this snapshot.')
  await user.click(screen.getByLabelText('I approve unlisted guest reading of this reviewed snapshot.'))
  await user.click(screen.getByLabelText('I confirm I have permission to share this content.'))
  await user.click(screen.getByRole('button', { name: 'Share reviewed snapshot' }))
  const field = await screen.findByLabelText<HTMLTextAreaElement>('New guest link')
  expect(field).toHaveValue(`${location.origin}/read/${token}`)
  expect(field.tagName).toBe('TEXTAREA')
  expect(field).toHaveAttribute('readonly')
  await user.click(field)
  expect(field.selectionEnd - field.selectionStart).toBe(field.value.length)
})

it('shows the outcome of a completed guest link action in the success tone and keeps the empty status unstyled', async () => {
  const client = { ...shareClient, list: vi.fn().mockResolvedValue([]), create: vi.fn().mockResolvedValue({ share, token, path: `/read/${token}` }) }
  const user = userEvent.setup()
  render(<SharePanel snapshot={snapshot} client={client} />)
  await screen.findByText('No active guest link for this snapshot.')
  const idle = screen.getAllByRole('status').find(region => region.textContent === '')
  expect(idle).toBeDefined()
  expect(idle).not.toHaveAttribute('class')
  await user.click(screen.getByLabelText('I approve unlisted guest reading of this reviewed snapshot.'))
  await user.click(screen.getByLabelText('I confirm I have permission to share this content.'))
  await user.click(screen.getByRole('button', { name: 'Share reviewed snapshot' }))
  const outcome = await screen.findByText('Guest link created for this reviewed snapshot only.')
  expect(outcome).toHaveAttribute('role', 'status')
  expect(outcome).toHaveClass('callout', 'callout-success')
})
