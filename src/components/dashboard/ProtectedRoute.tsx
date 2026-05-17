import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const token = localStorage.getItem("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzc3MDk3MTc4LCJpYXQiOjE3NzcwOTYyNzgsImp0aSI6ImQ2M2UzZTIwNDg3NzQwYTk4MTM4NGUyZGIxMzRkMWUxIiwidXNlcl9pZCI6IjIifQ.1aMOByxmu7hdHo-DXx2x0WncxxDToQ0eAQwc_u3sr5Q");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;