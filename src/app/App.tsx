import { Toaster } from 'sonner'
import { DemoProvider } from './state'
import { Dashboard } from './screens/Dashboard'

export default function App() {
  return (
    <DemoProvider>
      <Dashboard />
      <Toaster position="top-center" />
    </DemoProvider>
  )
}
