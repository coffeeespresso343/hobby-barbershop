import Layout from "@/components/layout/Layout";
import AboutPage from "@/pages/AboutPage";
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
      { path: "book", element: <BookingPage /> },
      { path: "preview", element: <Preview /> },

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
];

export const router = createBrowserRouter(routes);
