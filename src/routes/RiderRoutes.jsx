import React from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import { useSelector } from "react-redux";

import RiderLogin from "../pages/RiderLogin/RiderLogin";
import RiderDashboard from "../pages/RiderDashboard/RiderDashboard";
import RiderOrders from "../pages/RiderOrders/RiderOrders";
import RiderOrderDetails from "../pages/RiderOrderDetails.jsx/RiderOrderDetails";
import RiderHistory from "../pages/RiderHistory/RiderHistory";
import RiderProfile from "../pages/RiderProfile/RiderProfile";
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, token } = useSelector((state) => state.riderAuth);

  if (!isAuthenticated || !token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const RiderRoutes = () => {
  return (
    <Routes>
      <Route path="/login" element={<RiderLogin />} />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <RiderDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rider/orders"
        element={
          <ProtectedRoute>
            <RiderOrders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rider/orders/:orderId"
        element={
          <ProtectedRoute>
            <RiderOrderDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rider/history"
        element={
          <ProtectedRoute>
            <RiderHistory />
          </ProtectedRoute>
        }
      />
      <Route
        path="/rider/profile"
        element={
          <ProtectedRoute>
            <RiderProfile />
          </ProtectedRoute>
        }
      />

      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default RiderRoutes;
