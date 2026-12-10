import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { accountClient, type AccountClient } from './account-client'
import { configurePrivateSession, expirePrivateSession, getPrivateSession, subscribePrivateSession } from './private-session'
import { LoginPanel } from './LoginPanel'
import { AuthCard } from './AuthCard'
import { LocalProjects } from '../local-projects/LocalProjects'
interface PrivateWorkspaceProps { client?: AccountClient; workspace?: (ownerId: string) => ReactNode }
export function PrivateWorkspace({ client = accountClient, workspace }: PrivateWorkspaceProps) {
  const session = useSyncExternalStore(subscribePrivateSession, getPrivateSession)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [signingOut, setSigningOut] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    void client.runtime(controller.signal).then(async runtime => {
      const verified = runtime.mode === 'accounts' ? await client.session(controller.signal) : undefined
      if (controller.signal.aborted) return
      configurePrivateSession(runtime.mode, verified)
      setReady(true)
      setError('')
    }).catch((failure: unknown) => { if (!controller.signal.aborted) setError(failure instanceof Error ? failure.message : 'Workspace connection failed. Private editing is unavailable until the server is verified.') })
    return () => controller.abort()
  }, [client, attempt])

  async function logout() {
    if (!session.csrfToken) return
    const token = session.csrfToken
    setSigningOut(true)
    expirePrivateSession('Signing out. Private workspace and recovery drafts were cleared.')
    try { await client.logout(token); expirePrivateSession('Signed out. Private workspace and recovery drafts were cleared.') }
    catch { expirePrivateSession('Sign out could not reach the server. This workspace is closed; close this browser session or sign in again.') }
    finally { setSigningOut(false) }
  }
  if (!ready) return <AuthCard title="Connect workspace">{error ? <><p role="alert">{error}</p><button type="button" className="button-primary" onClick={() => { setError(''); setAttempt(value => value + 1) }}>Retry workspace connection</button></> : <p role="status">Verifying application service…</p>}</AuthCard>
  if (signingOut) return <AuthCard title="Signing out"><p role="status">Signing out… Private editing is closed.</p></AuthCard>
  if (session.mode === 'accounts' && !session.user) return <LoginPanel client={client} notice={session.notice} signedIn={verified => configurePrivateSession('accounts', verified)} />
  const owner = session.mode === 'accounts' ? session.user!.id : 'local'
  return <div className="workspace" key={`${owner}:${session.epoch}`}>
    {session.mode === 'accounts' && <header className="account-navigation"><p>Signed in as <span className="account-name">{session.user!.username}</span></p><button type="button" className="button" onClick={() => void logout()}>Sign out</button></header>}
    {workspace ? workspace(owner) : <LocalProjects ownerId={owner} sharingEnabled={session.mode === 'accounts'} />}
  </div>
}
