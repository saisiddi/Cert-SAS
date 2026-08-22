import AuthForm from '@/components/AuthForm'
import AuthShell from '@/components/AuthShell'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { message?: string }
}) {
  return (
    <AuthShell message={searchParams?.message}>
      <AuthForm mode="login" />
    </AuthShell>
  )
}
