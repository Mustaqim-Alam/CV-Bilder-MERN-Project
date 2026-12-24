import { Suspense, lazy } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster } from "sonner";
import { FullPageSpinner } from "./Components/ui/Spinner";
import Home from "./Pages/Home/Home";
import ProtectedRoute from "./routes/ProtectedRoutes";
import PublicRoute from "./routes/PublicRoutes";

// Route-level code splitting: the landing page stays light, the editor loads on demand.
const Login = lazy(() => import("./Components/Login"));
const Signup = lazy(() => import("./Components/Signup"));
const GoogleCallback = lazy(() => import("./Pages/GoogleCallback"));
const Dashboard = lazy(() => import("./Pages/Dashboard"));
const Editor = lazy(() => import("./Pages/Editor/Editor"));
const Build = lazy(() => import("./Pages/Build"));
const Jobs = lazy(() => import("./Pages/Jobs/Jobs"));
const Payment = lazy(() => import("./Pages/Payment"));
const NotFound = lazy(() => import("./Pages/NotFound"));

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<FullPageSpinner />}>
        <Routes>
          <Route path="/" element={<Home />} />
          {/* Open to everyone: build first, sign up only to download. */}
          <Route path="/build" element={<Build />} />
          <Route path="/build/:id" element={<Build />} />
          <Route path="/jobs" element={<Jobs />} />

          <Route element={<PublicRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
          </Route>

          <Route path="/auth/google/callback" element={<GoogleCallback />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/editor/:id" element={<Editor />} />
            <Route path="/payment" element={<Payment />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Toaster position="top-center" richColors closeButton />
    </BrowserRouter>
  );
}
