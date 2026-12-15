import { useEffect, useRef } from "react";
import Nav from "../features/Shared/Components/Nav";
import { Outlet, useLocation } from "react-router";

const AppLayout = () => {
  const { pathname, hash } = useLocation();
  const prevPathnameRef = useRef(pathname);

  // Scroll to top on route change (except hash navigation)
  useEffect(() => {
    if (prevPathnameRef.current === pathname) return;
    prevPathnameRef.current = pathname;
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash]);

  return (
    <>
      <Nav />
      <Outlet />
    </>
  );
};

export default AppLayout;
