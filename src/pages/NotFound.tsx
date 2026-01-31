import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    // If we're at /wallboard/ exactly, redirect to /wallboard/ (which should match /)
    // This handles cases where the server might be serving the wrong route
    if (location.pathname === '/wallboard/' || location.pathname === '/wallboard') {
      console.log("Redirecting to root route within basename");
      navigate('/', { replace: true });
      return;
    }
    
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">Oops! Page not found</p>
        <p className="mb-4 text-sm text-muted-foreground">Path: {location.pathname}</p>
        <a href="/wallboard/" className="text-primary underline hover:text-primary/90">
          Return to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
