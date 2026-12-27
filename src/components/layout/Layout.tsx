import { Suspense } from "react";
import { Navbar } from "./Navbar";
import { RouteTitle } from "./RouteTitle";
import ScrollManager from "./ScrollManager";
import { LoadingRows } from "../ui/AsyncState";
import { Outlet } from "react-router-dom";
import Footer from "./Footer";

const Layout = () => {
  return (
    <>
      <a
        href="#main"
        className="label-mono sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:bg-burgundy focus:px-4 focus:py-3 focus:text-cream"
      >
        Skip to content
      </a>
      <RouteTitle />
      <ScrollManager />
      <Navbar />
      <main id="main" tabIndex={-1} className="outline-none">
        {/* Page code loads on demand. The navbar and footer stay put meanwhile. */}
        <Suspense
          fallback={
            <div className="container-page py-24">
              <LoadingRows rows={3} />
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </>
  );
};

export default Layout;
