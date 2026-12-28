import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/vaults/$vaultId')({
  staticData: { pageTitle: 'Vault', pageDescription: 'A vault at Gringotts.' },
  component: Vault
})

function Vault() {
  const { vaultId } = Route.useParams()
  return <h1>Vault {vaultId}</h1>
}
