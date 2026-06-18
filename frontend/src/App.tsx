import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Landing from './pages/Landing'
import DashboardLayout from './components/layout/DashboardLayout'
import Dashboard from './pages/Dashboard'
import DealerMap from './pages/DealerMap'
import Reactivation from './pages/Reactivation'
import WhiteSpace from './pages/WhiteSpace'
import SKUOptimizer from './pages/SKUOptimizer'
import Simulator from './pages/Simulator'
import Agents from './pages/Agents'
import Copilot from './pages/Copilot'

const qc = new QueryClient({ defaultOptions: { queries: { staleTime: 30000 } } })

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="map" element={<DealerMap />} />
            <Route path="reactivation" element={<Reactivation />} />
            <Route path="whitespace" element={<WhiteSpace />} />
            <Route path="sku" element={<SKUOptimizer />} />
            <Route path="simulator" element={<Simulator />} />
            <Route path="agents" element={<Agents />} />
            <Route path="copilot" element={<Copilot />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  )
}
