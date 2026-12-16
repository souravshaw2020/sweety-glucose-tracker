import { Navigate, Outlet, useLocation } from "react-router-dom";

import useAuth from "../hooks/useAuth";

import Loader from "../components/common/Loader";

const PublicRoute = () => {
  const { loading, isAuthenticated } = useAuth();

  const location = useLocation();

  if (loading) {
    return <Loader />;
  }

  if (isAuthenticated) {
    const previousLocation = location.state?.from;

    const allowedPaths = ["/dashboard", "/reports"];

    const destination = allowedPaths.includes(previousLocation?.pathname)
      ? {
          pathname: previousLocation.pathname,
          search: previousLocation.search,
        }
      : "/dashboard";

    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
