import type { ReactNode } from "react";
import { Navigate, useLocation } from "react-router-dom";

import { isAdminAuthed } from "@/lib/adminSession";

export function AdminRequireAuth({ children }: { children: ReactNode }) {
  const location = useLocation();
  const authed = isAdminAuthed();

  if (!authed) {
    return <Navigate to="/admin" replace state={{ from: location.pathname }} />;
  }

  return children;
}
