import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './auth';
import Layout from './components/Layout';
import ResourceView from './components/ResourceView';
import Login from './pages/Login';
import Register from './pages/Register';
import Catalog from './pages/Catalog';
import { RESOURCES } from './resources';

function Protected({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/app/catalogo"
            element={
              <Protected>
                <Catalog />
              </Protected>
            }
          />
          {Object.values(RESOURCES).map((r) => (
            <Route
              key={r.key}
              path={`/app/${r.key}`}
              element={
                <Protected>
                  <ResourceView key={r.key} resource={r} />
                </Protected>
              }
            />
          ))}
          <Route path="*" element={<Navigate to="/app/catalogo" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
