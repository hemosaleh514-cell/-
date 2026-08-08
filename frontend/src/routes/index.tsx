import { createBrowserRouter, Navigate } from "react-router-dom";
import { ProtectedRoute } from "../components/layout/ProtectedRoute";
import { AdminLayout } from "../components/layout/AdminLayout";
import { LoginPage } from "../pages/auth/LoginPage";
import { DashboardPage } from "../pages/dashboard/DashboardPage";
import { CardsListPage } from "../pages/cards/CardsListPage";
import { CardDetailPage } from "../pages/cards/CardDetailPage";
import { CardCreatePage } from "../pages/cards/CardCreatePage";
import { CardEditPage } from "../pages/cards/CardEditPage";
import { PublicCardPage } from "../pages/public/PublicCardPage";

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/card/:publicId",
    element: <PublicCardPage />,
  },
  {
    path: "/",
    element: (
      <ProtectedRoute>
        <AdminLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <DashboardPage /> },
      { path: "cards", element: <CardsListPage /> },
      { path: "cards/new", element: <CardCreatePage /> },
      { path: "cards/:id", element: <CardDetailPage /> },
      { path: "cards/:id/edit", element: <CardEditPage /> },
    ],
  },
]);
