import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { queryClient } from '../api/queryClient'
import { useSession } from '../api/session'
import { SessionContext } from '../api/sessionContext'
import { router } from './router'
import './shell.css'

function SessionRouter() {
  const session = useSession()
  return <SessionContext.Provider value={session}>
    <RouterProvider router={router} />
  </SessionContext.Provider>
}

export default function App() {
  return <QueryClientProvider client={queryClient}><SessionRouter /></QueryClientProvider>
}
