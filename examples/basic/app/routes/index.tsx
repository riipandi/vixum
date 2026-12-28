import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  staticData: {
    pageTitle: 'Home',
    pageDescription: 'The wizarding bank on Diagon Alley.'
  },
  component: () => <h1>Gringotts</h1>
})
