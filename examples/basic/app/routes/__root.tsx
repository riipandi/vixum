import { Link, Outlet, createRootRoute, useMatches } from '@tanstack/react-router'

export const Route = createRootRoute({
  component: Root,
  notFoundComponent: () => <h1>No such vault</h1>
})

// The template `page` in src/main.rs uses, so the title stays the same as the user navigates.
function Root() {
  const matches = useMatches()
  const pageTitle = matches.findLast((match) => match.staticData.pageTitle)?.staticData.pageTitle
  // Only the root matches a path no route has.
  const notFound = matches.length === 1
  const title = notFound ? 'Not Found' : typeof pageTitle === 'function' ? pageTitle() : pageTitle

  return (
    <>
      <title>{title ? `${title} - Gringotts` : 'Gringotts'}</title>
      <nav>
        <Link to='/'>Home</Link> <Link to='/vaults'>Vaults</Link>{' '}
        <Link to='/vaults/$vaultId' params={{ vaultId: '713' }}>
          Vault 713
        </Link>
      </nav>
      <Outlet />
    </>
  )
}
