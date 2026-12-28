import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/vaults/')({
  staticData: { pageTitle: () => 'Vaults', pageDescription: 'Every vault under Gringotts.' },
  component: () => <h1>Vaults</h1>
})
