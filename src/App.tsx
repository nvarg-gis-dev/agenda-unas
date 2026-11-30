import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import { useStore } from './store/useStore'
import Layout from './components/Layout'
import Bienvenida from './pages/Bienvenida'
import Hoy from './pages/Hoy'
import NuevaCita from './pages/NuevaCita'
import CitaDetalle from './pages/CitaDetalle'
import Clientas from './pages/Clientas'
import ClientaDetalle from './pages/ClientaDetalle'
import Servicios from './pages/Servicios'
import Recordatorios from './pages/Recordatorios'
import Finanzas from './pages/Finanzas'
import Ajustes from './pages/Ajustes'
import Reserva from './pages/public/Reserva'

function Protegida() {
  const sesion = useStore((s) => s.sesion)
  return sesion ? <Outlet /> : <Navigate to="/" replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Bienvenida />} />
      <Route path="/r/:slug" element={<Reserva />} />
      <Route element={<Protegida />}>
        <Route path="/app" element={<Layout />}>
          <Route index element={<Navigate to="hoy" replace />} />
          <Route path="hoy" element={<Hoy />} />
          <Route path="nueva" element={<NuevaCita />} />
          <Route path="cita/:id" element={<CitaDetalle />} />
          <Route path="clientas" element={<Clientas />} />
          <Route path="clientas/:id" element={<ClientaDetalle />} />
          <Route path="servicios" element={<Servicios />} />
          <Route path="avisos" element={<Recordatorios />} />
          <Route path="finanzas" element={<Finanzas />} />
          <Route path="ajustes" element={<Ajustes />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
