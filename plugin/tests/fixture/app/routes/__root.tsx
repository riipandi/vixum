import { createRootRoute } from '@tanstack/react-router'

export const Route = createRootRoute({
  staticData: { pageTitle: 'Gringotts', pageDescription: 'The wizarding bank.' }
})
