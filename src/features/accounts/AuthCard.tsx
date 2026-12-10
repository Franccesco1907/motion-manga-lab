import './accounts.css'
import type { ReactNode } from 'react'

interface AuthCardProps { title: string; children: ReactNode }
export function AuthCard({ title, children }: AuthCardProps) {
  return <main className="local-projects">
    <div className="auth__card panel">
      <span className="brand-mark auth__mark" aria-hidden="true" />
      <p className="kicker">Private creator workspace</p>
      <h1>{title}</h1>
      {children}
    </div>
  </main>
}
