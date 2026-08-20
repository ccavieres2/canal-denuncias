import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { PublicLayout } from "./components/layout/PublicLayout";
import { AdminLayout } from "./components/layout/AdminLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { Home } from "./pages/public/Home";
import { Landing } from "./pages/public/Landing";
import { ReportWizard } from "./pages/public/wizard/ReportWizard";
import { ReportSuccess } from "./pages/public/ReportSuccess";
import { CaseAccess } from "./pages/public/CaseAccess";
import { SecureInbox } from "./pages/public/SecureInbox";
import { Login } from "./pages/admin/Login";
import { Security } from "./pages/admin/Security";
import { Dashboard } from "./pages/admin/Dashboard";
import { CaseDetail } from "./pages/admin/CaseDetail";
import { Users } from "./pages/admin/Users";
import { AuditLogs } from "./pages/admin/AuditLogs";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/canal-etico" element={<Landing />} />
          <Route path="/canal-etico/nueva-denuncia" element={<ReportWizard />} />
          <Route path="/canal-etico/comprobante" element={<ReportSuccess />} />
          <Route path="/canal-etico/consultar" element={<CaseAccess />} />
          <Route path="/canal-etico/buzon" element={<SecureInbox />} />
        </Route>

        <Route path="/admin/login" element={<Login />} />

        <Route path="/admin" element={<ProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route index element={<Navigate to="casos" replace />} />
            <Route path="seguridad" element={<Security />} />

            <Route element={<ProtectedRoute allowedRoles={["receptor", "supervisor", "investigador"]} />}>
              <Route path="casos" element={<Dashboard />} />
              <Route path="casos/:id" element={<CaseDetail />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["admin_tecnico"]} />}>
              <Route path="usuarios" element={<Users />} />
            </Route>

            <Route element={<ProtectedRoute allowedRoles={["auditor", "supervisor"]} />}>
              <Route path="auditoria" element={<AuditLogs />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
