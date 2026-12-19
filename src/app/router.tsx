import Layout from "@/components/layout/Layout";
import AboutPage from "@/pages/AboutPage";
import BookingPage from "@/pages/BookingPage";
import GalleryPage from "@/pages/GalleryPage";
import HomePage from "@/pages/HomePage";
import NotFoundPage from "@/pages/NotFoundPage";
import Preview from "@/pages/Preview";
import ServicesPage from "@/pages/ServicesPage";
import VisitPage from "@/pages/VisitPage";
import { createBrowserRouter, type RouteObject } from "react-router-dom";

const routes: RouteObject[] = [
  {
    element: <Layout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "/services", element: <ServicesPage /> },
      { path: "/about", element: <AboutPage /> },
      { path: "/gallery", element: <GalleryPage /> },
      { path: "/visit", element: <VisitPage /> },
      { path: "/book", element: <BookingPage /> },
      { path: "/preview", element: <Preview /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];

export const router = createBrowserRouter(routes);
