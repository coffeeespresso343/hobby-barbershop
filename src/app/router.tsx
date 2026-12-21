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
import Preview from "@/pages/Preview";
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

const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "services", element: <ServicesPage /> },
      { path: "about", element: <AboutPage /> },
      { path: "gallery", element: <GalleryPage /> },
      { path: "visit", element: <VisitPage /> },
      { path: "preview", element: <Preview /> },
      { path: "dashboard", element: <DashboardPage /> },

      ...(import.meta.env.DEV
        ? [
            { path: "styleguid", element: <StyleGuidePage /> },
            {
              path: "dev",
              element: (
                <Suspense fallback={null}>
                  <SupabaseCheckPage />
                </Suspense>
              ),
            },
          ]
        : []),

      { path: "*", element: <NotFoundPage /> },
    ],
  },
  {
    element: <GuestOnly />,
    children: [
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
    ],
  },
  {
    element: <RequiredAuth />,
    children: [
      { path: "book", element: <BookingPage /> },
      {
        element: <RequiredRole role="admin" />,
        children: [{ path: "admin", element: <AdminPage /> }],
      },
    ],
  },
];

export const router = createBrowserRouter(routes);
