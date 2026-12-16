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
    const previousPath = location.state?.from?.pathname;

    const destination = previousPath?.startsWith("/dashboard")
      ? previousPath
      : "/dashboard";

    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
};

export default PublicRoute;
