
import { useEffect, useState } from "react";
import { getDashboardMetrics } from "../services/dashboardService";
import { useAuth } from "../context/AuthContext";

const severityStyles = {
  critical: "bg-red-500/10 text-red-400",
  high: "bg-orange-500/10 text-orange-400",
  medium: "bg-yellow-500/10 text-yellow-400",
  low: "bg-blue-500/10 text-blue-400"
};

const statusStyles = {
  open: "bg-red-500/10 text-red-400",
  acknowledged: "bg-yellow-500/10 text-yellow-400",
  investigating: "bg-blue-500/10 text-blue-400",
  resolved: "bg-emerald-500/10 text-emerald-400"
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });

export default function Dashboard() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      try {
        const response = await getDashboardMetrics();

        if (active) {
          setDashboard(response.data);
          setError("");
        }
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950 text-slate-400">
        Loading dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 text-white">
        <p className="text-red-400">{error}</p>
      </div>
    );
  }

  const { summary, severityBreakdown, recentIncidents } = dashboard;

  const metrics = [
    {
      label: "Total Incidents",
      value: summary.totalIncidents,
      color: "text-white"
    },
    {
      label: "Open Incidents",
      value: summary.openIncidents,
      color: "text-orange-400"
    },
    {
      label: "Resolved Incidents",
      value: summary.resolvedIncidents,
      color: "text-emerald-400"
    },
    {
      label: "Active Services",
      value: summary.totalServices,
      color: "text-teal-400"
    }
  ];

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white md:p-10">

      {/* Header */}
      <header className="mb-8">
        <p className="text-sm text-teal-400">Overview</p>

        <h1 className="mt-1 text-3xl font-bold">
          Welcome back, {user?.fullName}
        </h1>

        <p className="mt-2 text-slate-400">
          Here's what's happening in your workspace.
        </p>
      </header>

      {/* Summary Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className="rounded-xl border border-slate-800 bg-slate-900 p-5"
          >
            <p className="text-sm text-slate-400">
              {metric.label}
            </p>

            <p className={`mt-3 text-3xl font-bold ${metric.color}`}>
              {metric.value}
            </p>
          </div>
        ))}
      </section>

      {/* Severity Breakdown */}
      <section className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-6">
        <h2 className="text-lg font-semibold">
          Incidents by Severity
        </h2>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {Object.entries(severityBreakdown).map(([severity, count]) => (
            <div
              key={severity}
              className="rounded-lg border border-slate-800 p-4"
            >
              <p className="text-sm capitalize text-slate-400">
                {severity}
              </p>

              <p className="mt-2 text-2xl font-bold">
                {count}
              </p>

              <span
                className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-medium capitalize ${severityStyles[severity]}`}
              >
                {severity}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Incidents */}
      <section className="mt-8 overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="border-b border-slate-800 p-6">
          <h2 className="text-lg font-semibold">
            Recent Incidents
          </h2>

          <p className="mt-1 text-sm text-slate-400">
            Latest incidents reported in your workspace.
          </p>
        </div>

        {recentIncidents.length === 0 ? (
          <p className="p-8 text-center text-slate-400">
            No incidents found.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/50 text-slate-400">
                <tr>
                  <th className="px-6 py-4">Incident</th>
                  <th className="px-6 py-4">Service</th>
                  <th className="px-6 py-4">Severity</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Created</th>
                </tr>
              </thead>

              <tbody>
                {recentIncidents.map((incident) => (
                  <tr
                    key={incident._id}
                    className="border-t border-slate-800"
                  >
                    <td className="px-6 py-4 font-medium">
                      {incident.title}
                    </td>

                    <td className="px-6 py-4 text-slate-400">
                      {incident.service?.name || "Unknown service"}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${severityStyles[incident.severity]}`}
                      >
                        {incident.severity}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[incident.status]}`}
                      >
                        {incident.status}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-6 py-4 text-slate-400">
                      {formatDate(incident.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </main>
  );
}
