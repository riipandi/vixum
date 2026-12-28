import { bank } from '@/bank'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/vaults')({
  staticData: { pageTitle: () => 'Vaults', pageDescription: () => `Every vault under ${bank}.` }
})
