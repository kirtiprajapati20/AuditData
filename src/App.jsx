import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import routes from "./routes/routes";
import Tabs from "./views/Components/Dashboard/Tabs";
import { ProtectedRoute, PublicRoute } from "./ProtectedRoute";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import ScrollToTop from "./common/ScrollToTop";
import dayjs from "dayjs";
import { AuthProvider } from "./context/ProfileUpdateContext";

const getTabFromBookingDate = (bookingDate) => {
  const today = dayjs().startOf("day");
  const date = dayjs(bookingDate, "YYYY-MM-DD").startOf("day");

  if (date.isSame(today)) return "today";
  if (date.isAfter(today)) return "upcoming";
  return "outgoing";
};

const AppInner = () => {
  const navigate = useNavigate();

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    const handler = (event) => {
      const data = event.data;
      if (data?.type === "OPEN_BOOKING_FROM_NOTIFICATION") {
        const { bookingId, bookingDate } = data;
        if (!bookingId || !bookingDate) return;

        const tabKey = getTabFromBookingDate(bookingDate);

        navigate("/dashboard", {
          state: {
            fromNotification: true,
            bookingId,
            tab: tabKey,
          },
        });
      }
    };

    navigator.serviceWorker.addEventListener("message", handler);
    return () =>
      navigator.serviceWorker.removeEventListener("message", handler);
  }, [navigate]);

  return (
    <>
      <ScrollToTop />
      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        pauseOnFocusLoss
        draggable
        pauseOnHover
      />

      <Routes>
        {routes.map((route, index) => {
          const Page = route.component;
          const Layout = route.layout || React.Fragment;

          const isPublic =
            route.path === "/" || route.path === "/forgot-password";

          const content = (
            <>
              {route.tabs && <Tabs />}
              <Layout>
                <Page />
              </Layout>
            </>
          );

          return (
            <Route
              key={index}
              path={route.path}
              element={
                isPublic ? (
                  <PublicRoute>{content}</PublicRoute>
                ) : (
                  <ProtectedRoute>{content}</ProtectedRoute>
                )
              }
            />
          );
        })}
      </Routes>
    </>
  );
};

import { InventoryProvider } from "./context/InventoryContext";

function App() {
  return (
    <AuthProvider>
      <InventoryProvider>
        <BrowserRouter>
          <AppInner />
        </BrowserRouter>
      </InventoryProvider>
    </AuthProvider>
  );
}

export default App;
