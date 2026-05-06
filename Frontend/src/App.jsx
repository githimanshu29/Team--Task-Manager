import React, { Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/layout/Layout";
import PrivateRoute from "./components/guards/PrivateRoute";
import AdminRoute from "./components/guards/AdminRoute";
import Spinner from "./components/ui/Spinner";

// Lazy load pages for code splitting. This ensures the initial bundle is small
// and chunks are only downloaded when the user visits that specific route.
const Login = React.lazy(() => import("./pages/auth/Login"));
const Register = React.lazy(() => import("./pages/auth/Register"));
const Dashboard = React.lazy(() => import("./pages/Dashboard"));
const ProjectList = React.lazy(() => import("./pages/projects/ProjectList"));
const ProjectDetail = React.lazy(() => import("./pages/projects/ProjectDetail"));
const MyTasks = React.lazy(() => import("./pages/tasks/MyTasks"));
const TeamManagement = React.lazy(() => import("./pages/team/TeamManagement"));

function App() {
  return (
    // Suspense acts as a fallback while the lazy-loaded chunk is fetched over the network.
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* PrivateRoutes check Redux auth state. If not auth'd, it navigates to /login */}
        <Route element={<PrivateRoute />}>
          {/* Layout includes the Navbar and Sidebar, and renders children in <Outlet /> */}
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<ProjectList />} />
            <Route path="/projects/:id" element={<ProjectDetail />} />
            <Route path="/my-tasks" element={<MyTasks />} />

            {/* AdminRoute checks if user.role === 'Admin'. If not, blocks render. */}
            <Route element={<AdminRoute />}>
              <Route path="/team" element={<TeamManagement />} />
            </Route>
          </Route>
        </Route>

        {/* Catch all unmatched routes */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
