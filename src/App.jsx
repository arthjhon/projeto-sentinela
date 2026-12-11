import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { REDIRECTS_LEGADOS, legacyTarget, ehPerfilAuditoria } from './config/adminNav';
import { isLinksHost } from './config/site';

import './App.css';
import { PageSkeleton } from './components/Skeleton';
import LoginSkeleton from './pages/LoginSkeleton';

const PublicLayout = lazy(() => import('./pages/public/PublicLayout'));
const LandingPage = lazy(() => import('./pages/LandingPage'));
const TeamPage = lazy(() => import('./pages/public/TeamPage'));
const SupportUsPage = lazy(() => import('./pages/public/SupportUsPage'));
const MonitoringPage = lazy(() => import('./pages/public/MonitoringPage'));
const DataGuidePage = lazy(() => import('./pages/public/DataGuidePage'));
const PublicNotFoundPage = lazy(() => import('./pages/public/PublicNotFoundPage'));
const LinksPage = lazy(() => import('./pages/public/LinksPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));

const AdminProviders = lazy(() => import('./components/AdminProviders'));
const ProtectedRoute = lazy(() => import('./components/ProtectedRoute'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const SensorsPage = lazy(() => import('./pages/admin/SensorsPage'));
const BuoyFichaPage = lazy(() => import('./pages/admin/BuoyFichaPage'));
const StatusPage = lazy(() => import('./pages/admin/StatusPage'));
const ContextoPage = lazy(() => import('./pages/admin/ContextoPage'));
const UsersPage = lazy(() => import('./pages/admin/UsersPage'));
const OtaPage = lazy(() => import('./pages/admin/OtaPage'));
const SettingsPage = lazy(() => import('./pages/admin/SettingsPage'));
const ChangelogPage = lazy(() => import('./pages/admin/ChangelogPage'));
const AuditoriaPage = lazy(() => import('./pages/admin/AuditoriaPage'));
const ConfigIndex = lazy(() => import('./components/admin/ConfigIndex'));
const NotFoundPage = lazy(() => import('./pages/admin/NotFoundPage'));
const AdminSection = lazy(() => import('./components/admin/AdminSection'));
const RequireGestao = lazy(() => import('./components/admin/RequireGestao'));

// Enquanto a rota (lazy) carrega: skeleton da página, não texto/spinner.
// No /login é o skeleton da própria tela (fundo, card e logo de verdade).
const RouteLoader = () => {
  const { pathname } = useLocation();
  return pathname.startsWith('/login') ? <LoginSkeleton /> : <PageSkeleton />;
};

const lazyElement = (Component, props = {}) => (
  <Suspense fallback={<RouteLoader />}>
    <Component {...props} />
  </Suspense>
);

// Endereço antigo do admin -> novo, mantendo ?query e #hash (favoritos, links em e-mail).
function LegacyRedirect({ antigo }) {
  const { search, hash } = useLocation();
  return <Navigate to={legacyTarget(antigo, search, hash)} replace />;
}

function App() {
  // links.sentinela.eco.br: o mesmo build, mas qualquer caminho mostra só a
  // página de links (os botões dela levam ao site principal).
  if (isLinksHost(window.location.hostname)) {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="*" element={lazyElement(LinksPage)} />
        </Routes>
      </BrowserRouter>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={lazyElement(PublicLayout)}>
          <Route path="/" element={lazyElement(LandingPage)} />
          <Route path="/monitoramento" element={lazyElement(MonitoringPage)} />
          <Route path="/equipe" element={lazyElement(TeamPage)} />
          <Route path="/entenda" element={lazyElement(DataGuidePage)} />
          <Route path="/apoie" element={lazyElement(SupportUsPage)} />
          {/* /apoiadores e /evolucao fora do ar temporariamente (2026-12-02):
              SupportersPage e EvolucaoPage continuam no repositório; para voltar,
              restaurar o lazy import, a rota e os links em PublicNavbar e Footer.
              Enquanto isso, os endereços antigos levam para a home. */}
          <Route path="/apoiadores" element={<Navigate to="/" replace />} />
          <Route path="/evolucao" element={<Navigate to="/" replace />} />
          {/* Endereço público desconhecido: 404 com links de volta */}
          <Route path="*" element={lazyElement(PublicNotFoundPage)} />
        </Route>

        {/* Página de links ("link na bio"): tela própria, sem menu nem rodapé.
            Endereço público é links.sentinela.eco.br; /links fica para o dev. */}
        <Route path="/links" element={lazyElement(LinksPage)} />

        {/* Auth and Admin Routes */}
        <Route element={lazyElement(AdminProviders)}>
          <Route path="/login" element={lazyElement(LoginPage)} />
          <Route path="/admin" element={lazyElement(ProtectedRoute)}>
            <Route element={lazyElement(AdminLayout)}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={lazyElement(AdminDashboard)} />
              <Route path="boias" element={lazyElement(AdminSection, { secao: 'boias', rotulo: 'Seções de Boias' })}>
                <Route index element={<Navigate to="frota" replace />} />
                <Route path="frota" element={lazyElement(SensorsPage)} />
                <Route element={lazyElement(RequireGestao)}>
                  <Route path="firmware" element={lazyElement(OtaPage)} />
                </Route>
                <Route path=":codigo" element={lazyElement(BuoyFichaPage)} />
              </Route>
              <Route path="status" element={lazyElement(StatusPage)} />
              <Route path="contexto" element={lazyElement(ContextoPage)} />
              <Route path="config" element={lazyElement(AdminSection, { secao: 'config', rotulo: 'Seções de Configurações' })}>
                <Route index element={lazyElement(ConfigIndex)} />
                {/* Telas de gestão: o guarda único mora aqui (páginas ainda têm o próprio, redundante) */}
                <Route element={lazyElement(RequireGestao)}>
                  <Route path="site" element={lazyElement(SettingsPage)} />
                  <Route path="changelog" element={lazyElement(ChangelogPage)} />
                  <Route path="operadores" element={lazyElement(UsersPage)} />
                </Route>
                {/* Auditoria: admin e operador (a conta demo, visualizador, não lê o log) */}
                <Route element={lazyElement(RequireGestao, { permitido: ehPerfilAuditoria, mensagem: 'O log de auditoria é restrito a administradores e operadores.' })}>
                  <Route path="auditoria" element={lazyElement(AuditoriaPage)} />
                </Route>
              </Route>
              {/* Endereços antigos (antes de 2026-11-22) */}
              {Object.keys(REDIRECTS_LEGADOS).map((antigo) => (
                <Route key={antigo} path={antigo} element={<LegacyRedirect antigo={antigo} />} />
              ))}
              {/* Endereço desconhecido sob /admin: 404 do painel, não a landing pública */}
              <Route path="*" element={lazyElement(NotFoundPage)} />
            </Route>
          </Route>
        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;
