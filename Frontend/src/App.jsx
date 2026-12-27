import React, { lazy, Suspense, useEffect } from "react";
import "./App.css";
import { ToastContainer } from "react-toastify";
import { Routes, Route, useLocation } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import LearningPod from "./components/landing/Landing";
import { loadMainLayout } from "./utils/preload";
import { titleFor } from "./routes";

// Separate download, so visitors to the landing page don't wait for the whole app
const MainLayout = lazy(loadMainLayout);

const PageTitle = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = titleFor(pathname);
  }, [pathname]);
  return null;
};

function App() {
  return (
    <ThemeProvider>
      <ToastContainer position="top-center" autoClose={3000} />
      <PageTitle />
      <Routes>
        {/* Landing Page without Navbar & Sidebar */}
        <Route path="/" element={<LearningPod />} />

        {/* Main layout for dashboard & other pages */}
        <Route
          path="/*"
          element={
            <Suspense fallback={null}>
              <MainLayout />
            </Suspense>
          }
        />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
