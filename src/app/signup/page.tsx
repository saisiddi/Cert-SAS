import AuthForm from '@/components/AuthForm'
import Link from 'next/link'

export default function SignupPage() {
  return (
    <div>
      <header className="flex items-center justify-between border-b-2 border-neon-border px-6 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-neon-green">
          CertSaS
        </Link>
      </header>
      <AuthForm mode="signup" />
    </div>
  )
}
