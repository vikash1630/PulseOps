import api from "./api";

export const getDashboardMetrics = () => {
  return api("/dashboard/metrics");
};