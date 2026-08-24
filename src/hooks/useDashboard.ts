import { useEffect, useState } from "react";
import { emptyDashboard, fetchDashboard, type DashboardData } from "../api/dashboard";

export type DashboardLoad =
  | { phase: "loading"; data: DashboardData }
  | { phase: "ready"; data: DashboardData }
  | { phase: "error"; data: DashboardData };

export function useDashboard(): DashboardLoad {
  const [state, setState] = useState<DashboardLoad>({ phase: "loading", data: emptyDashboard });

  useEffect(() => {
    let active = true;
    fetchDashboard()
      .then((data) => {
        if (active) setState({ phase: "ready", data });
      })
      .catch(() => {
        if (active) setState({ phase: "error", data: emptyDashboard });
      });
    return () => {
      active = false;
    };
  }, []);

  return state;
}
