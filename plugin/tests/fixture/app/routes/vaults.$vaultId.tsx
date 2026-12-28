import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/vaults/$vaultId')({ staticData: { pageTitle: 'Vault' } })
