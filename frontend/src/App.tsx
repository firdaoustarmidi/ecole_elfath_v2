import { Navigate, Route, Routes } from 'react-router-dom'
import { homeFor, RequireRole, useAuth } from './auth/AuthProvider'
import { AppShell } from './components/layout/AppShell'
import Home from './pages/public/Home'
import Login from './pages/public/Login'
import AdminDashboard from './pages/admin/AdminDashboard'
import { AdminClasses, AdminEleves, AdminPaiements, AdminTransport } from './pages/admin/AdminPages'
import { ProfAppel, ProfDashboard, ProfNotes } from './pages/prof/ProfPages'
import { EleveDashboard, EleveNotes } from './pages/eleve/ElevePages'
import ParentDashboard from './pages/parent/ParentDashboard'
import AnnoncesPage from './pages/shared/AnnoncesPage'

function EspaceIndex() {
  const { user } = useAuth()
  return <Navigate to={user ? homeFor(user.role) : '/login'} replace />
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/espace" element={<RequireRole><AppShell /></RequireRole>}>
        <Route index element={<EspaceIndex />} />
        <Route path="annonces" element={<AnnoncesPage />} />

        <Route path="admin" element={<RequireRole roles={['admin']}><AdminDashboard /></RequireRole>} />
        <Route path="admin/eleves" element={<RequireRole roles={['admin']}><AdminEleves /></RequireRole>} />
        <Route path="admin/classes" element={<RequireRole roles={['admin']}><AdminClasses /></RequireRole>} />
        <Route path="admin/transport" element={<RequireRole roles={['admin']}><AdminTransport /></RequireRole>} />
        <Route path="admin/paiements" element={<RequireRole roles={['admin']}><AdminPaiements /></RequireRole>} />

        <Route path="prof" element={<RequireRole roles={['professeur']}><ProfDashboard /></RequireRole>} />
        <Route path="prof/appel" element={<RequireRole roles={['professeur']}><ProfAppel /></RequireRole>} />
        <Route path="prof/notes" element={<RequireRole roles={['professeur']}><ProfNotes /></RequireRole>} />

        <Route path="eleve" element={<RequireRole roles={['etudiant']}><EleveDashboard /></RequireRole>} />
        <Route path="eleve/notes" element={<RequireRole roles={['etudiant']}><EleveNotes /></RequireRole>} />

        <Route path="parent" element={<RequireRole roles={['parent']}><ParentDashboard /></RequireRole>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
