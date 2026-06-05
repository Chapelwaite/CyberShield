import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ui/ProtectedRoute.jsx';
import Layout from './components/layout/Layout.jsx';

import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Forms from './pages/Forms.jsx';
import FormEditor from './pages/FormEditor.jsx';
import Logs from './pages/Logs.jsx';
import Blocklist from './pages/Blocklist.jsx';
import Allowlist from './pages/Allowlist.jsx';
import TestRequest from './pages/TestRequest.jsx';
import Settings from './pages/Settings.jsx';
import NotFound from './pages/NotFound.jsx';

export default function App() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Protected (wrapped in the dashboard Layout) */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/forms" element={<Forms />} />
        <Route path="/forms/new" element={<FormEditor />} />
        <Route path="/forms/:id/edit" element={<FormEditor />} />
        <Route path="/logs" element={<Logs />} />
        <Route path="/blocklist" element={<Blocklist />} />
        <Route path="/allowlist" element={<Allowlist />} />
        <Route path="/test-request" element={<TestRequest />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
