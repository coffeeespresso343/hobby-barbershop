import Layout from "@/components/layout/Layout";
import { GuestOnly, RequiredAuth, RequiredRole } from "@/features/auth/Guards";
import AboutPage from "@/pages/AboutPage";
import AdminPage from "@/pages/auth/AdminPage";
import DashboardPage from "@/pages/auth/DashboardPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import BookingPage from "@/pages/BookingPage";
import GalleryPage from "@/pages/GalleryPage";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import ServicesPage from "@/pages/ServicesPage";
import StyleGuidePage from "@/pages/StyleGuidePage";
import VisitPage from "@/pages/VisitPage";
import { lazy, Suspense } from "react";
import { createBrowserRouter, type RouteObject } from "react-router-dom";

const SupabaseCheckPage = lazy(() =>
  import("@/pages/SupabaseCheckPage").then((module) => ({
    default: module.SupabaseCheckPage,
  })),
);

const publicRoutes: RouteObject[] = [
  { index: true, element: <HomePage /> },
  { path: "services", element: <ServicesPage /> },
  { path: "about", element: <AboutPage /> },
  { path: "gallery", element: <GalleryPage /> },
  { path: "visit", element: <VisitPage /> },
];

/**
 * Only for sigined out visotors: Signed in people are sent to dashboard.
 */
const guestRoutes: RouteObject[] = [
  {
    element: <GuestOnly />,
    children: [
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
    ],
  },
];

const memberRoutes: RouteObject[] = [
  {
    element: <RequiredAuth />,
    children: [
      { path: "book", element: <BookingPage /> },
      { path: "dashboard", element: <DashboardPage /> },

      // Admins only. Everyone else sees a 'Staff only' page.
      {
        element: <RequiredRole role="admin" />,
        children: [{ path: "admin", element: <AdminPage /> }],
      },
    ],
  },
];

const devRoutes: RouteObject[] = import.meta.env.DEV
  ? [
      { path: "styleguide", element: <StyleGuidePage /> },
      {
        path: "dev",
        element: (
          <Suspense fallback={null}>
            <SupabaseCheckPage />
          </Suspense>
        ),
      },
    ]
  : [];

const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      ...publicRoutes,
      ...guestRoutes,
      ...memberRoutes,
      ...devRoutes,
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
