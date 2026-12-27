import Layout from "@/components/layout/Layout";
import type { RouteHandle } from "@/components/layout/RouteTitle";
import { GuestOnly, RequiredAuth, RequiredRole } from "@/features/auth/Guards";
import HomePage from "@/pages/HomePage";
import { lazy, type ComponentType } from "react";
import { createBrowserRouter, type RouteObject } from "react-router-dom";

/**
 * Pages other than home page load on demand, so a visitor downloads only the code
 * for the page they open. <Layout/> wraps the page in <Suspense/>
 * @param load
 * @param name
 */
function page<K extends string>(
  load: () => Promise<Record<K, ComponentType>>,
  name: K,
) {
  return lazy(() => load().then((module) => ({ default: module[name] })));
}

const AboutPage = page(() => import("@/pages/AboutPage"), "AboutPage");
const AdminPage = page(() => import("@/pages/auth/AdminPage"), "AdminPage");
const BookingPage = page(() => import("@/pages/BookingPage"), "BookingPage");
const DashboardPage = page(
  () => import("@/pages/auth/DashboardPage"),
  "DashboardPage",
);
const ForgotPasswordPage = page(
  () => import("@/pages/auth/ForgotPasswordPage"),
  "ForgotPasswordPage",
);
const GalleryPage = page(() => import("@/pages/GalleryPage"), "GalleryPage");
const LoginPage = page(() => import("@/pages/auth/LoginPage"), "LoginPage");
const NotFoundPage = page(() => import("@/pages/NotFoundPage"), "NotFoundPage");
const RegisterPage = page(
  () => import("@/pages/auth/RegisterPage"),
  "RegisterPage",
);
const ResetPasswordPage = page(
  () => import("@/pages/auth/ResetPasswordPage"),
  "ResetPasswordPage",
);
const ServicesPage = page(() => import("@/pages/ServicesPage"), "ServicesPage");
const VisitPage = page(() => import("@/pages/VisitPage"), "VisitPage");

const title = (value: string): { handle: RouteHandle } => ({
  handle: { title: value },
});

const publicRoutes: RouteObject[] = [
  {
    index: true,
    element: <HomePage />,
  },
  {
    path: "services",
    element: <ServicesPage />,
    ...title("Services"),
  },
  {
    path: "about",
    element: <AboutPage />,
    ...title("About"),
  },
  {
    path: "gallery",
    element: <GalleryPage />,
    ...title("Gallery"),
  },
  {
    path: "visit",
    element: <VisitPage />,
    ...title("Visit"),
  },
  {
    path: "reset-password",
    element: <ResetPasswordPage />,
    ...title("Choose a new password"),
  },
];

const guestRoutes: RouteObject[] = [
  {
    element: <GuestOnly />,
    children: [
      { path: "login", element: <LoginPage />, ...title("Log in") },
      {
        path: "register",
        element: <RegisterPage />,
        ...title("Create an account"),
      },
      {
        path: "forgot-password",
        element: <ForgotPasswordPage />,
        ...title("Log  in"),
      },
    ],
  },
];

const memberRoutes: RouteObject[] = [
  {
    element: <RequiredAuth />,
    children: [
      { path: "book", element: <BookingPage />, ...title("Book a chair") },
      {
        path: "dashboard",
        element: <DashboardPage />,
        ...title("Your account"),
      },
      {
        element: <RequiredRole role="admin" />,
        children: [
          { path: "admin", element: <AdminPage />, ...title("Admin") },
        ],
      },
    ],
  },
];

const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      ...publicRoutes,
      ...guestRoutes,
      ...memberRoutes,
      { path: "*", element: <NotFoundPage />, ...title("Page not found") },
    ],
  },
];

export const router = createBrowserRouter(routes);
