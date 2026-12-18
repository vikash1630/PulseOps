import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  RefreshCw,
  Layers,
  CircleAlert,
  CircleCheck,
  Boxes,
} from "lucide-react";

import { useEffect, useState } from "react";
import { getDashboardMetrics } from "../services/dashboardService";
import { useAuth } from "../context/AuthContext";

const severityStyles = {
  critical: "bg-red-500/10 text-red-400",
  high: "bg-orange-500/10 text-orange-400",
  medium: "bg-yellow-500/10 text-yellow-400",
  low: "bg-blue-500/10 text-blue-400",
};

const statusStyles = {
  open: "bg-red-500/10 text-red-400",
  acknowledged: "bg-yellow-500/10 text-yellow-400",
  investigating: "bg-blue-500/10 text-blue-400",
  resolved: "bg-emerald-500/10 text-emerald-400",
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function Dashboard() {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [revision, setRevision] = useState(0);
  const [selected, setSelected] = useState("");
  function refresh() {
    setLoading(true);
    setError("");
    setRevision((value) => value + 1);
  }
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
        if (active) setError(err.message || "Unable to load dashboard.");
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, [revision]);

  if (!dashboard) {
    return (
      <div className="grid min-h-[70vh] place-items-center">
        {loading ? (
          <p className="wait" role="status">
            Loading dashboard…
          </p>
        ) : (
          <div role="alert">
            {error}{" "}
            <button className="text-teal-400" onClick={refresh}>
              Try again
            </button>
          </div>
        )}
      </div>
    );
  }

  const { summary, severityBreakdown, recentIncidents } = dashboard;
  const metrics = [
    [
      "Total incidents",
      summary.totalIncidents,
      Layers,
      "#a9a3ff",
      "/incidents",
    ],
    [
      "Open incidents",
      summary.openIncidents,
      CircleAlert,
      "#ffac72",
      "/incidents",
    ],
    [
      "Resolved incidents",
      summary.resolvedIncidents,
      CircleCheck,
      "#55dfbb",
      "/incidents",
    ],
    ["Total services", summary.totalServices, Boxes, "#80bdff", "/services"],
  ];
  const colors = {
    critical: "#ff7386",
    high: "#ffac72",
    medium: "#f7d269",
    low: "#80bdff",
  };
  const entries = Object.entries(severityBreakdown);
  const total = entries.reduce((sum, [, n]) => sum + Number(n), 0);
  let offset = 0;
  const slices = entries.map(([key, n]) => {
    const share = total ? (n / total) * 100 : 0;
    const slice = {
      key,
      n,
      share,
      start: offset,
      color: colors[key] || "#aea8ff",
    };
    offset += share;
    return slice;
  });
  const active = slices.find((item) => item.key === selected);
  const shown = active
    ? recentIncidents.filter((item) => item.severity === selected)
    : recentIncidents;
  return (
    <div className="page">
      <header className="page-head mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-400">
            <Layers size={17} />
            Dashboard
          </div>
          <h1 className="mt-2 text-3xl font-bold">Incident overview</h1>
          <p className="mt-2 text-sm text-slate-400">
            {user?.workspace?.name || "My Workspace"} · {user?.fullName}
          </p>
        </div>
        <button
          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm"
          onClick={refresh}
          disabled={loading}
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </header>
      {error && (
        <p role="alert" className="mb-4 text-red-400">
          {error} Showing previous data.
        </p>
      )}
      <div className="metrics">
        {metrics.map(([label, count, Icon, color, to]) => (
          <Link
            to={to}
            className="panel metric"
            key={label}
            style={{ "--tone": color }}
          >
            <span>
              <Icon size={17} />
              {label}
            </span>
            <strong>{count}</strong>
            <ArrowUpRight size={17} />
          </Link>
        ))}
      </div>
      <section className="panel breakdown">
        <div className="severity-ring">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="51" stroke="#273143" />
            {slices.map(
              ({ key, start, share, color }) =>
                share > 0 && (
                  <circle
                    key={key}
                    cx="60"
                    cy="60"
                    r="51"
                    pathLength="100"
                    stroke={color}
                    opacity={active && selected !== key ? 0.2 : 1}
                    strokeDasharray={
                      Math.max(share * 0.85, share - 0.55) + " 100"
                    }
                    strokeDashoffset={-start}
                  />
                ),
            )}
          </svg>
          <div>
            <strong>{active ? active.n : total}</strong>
            {active ? active.key : "Incidents"}
          </div>
        </div>
        <div className="min-w-0 flex-1">
          <h2>Incidents by severity</h2>
          <p className="mt-1 text-sm text-slate-400">
            Select a severity to filter recent incidents.
          </p>
          <div className="legend">
            {slices.map(({ key, n, share, color }) => (
              <button
                key={key}
                style={{ "--tone": color }}
                aria-pressed={key === selected}
                onClick={() => setSelected(selected === key ? "" : key)}
              >
                <span>{key}</span>
                <b>{n}</b>
                <small>{Math.round(share)}%</small>
              </button>
            ))}
          </div>
        </div>
      </section>
      <section className="panel overflow-hidden">
        <div className="list-head">
          <h2>Recent incidents</h2>
          {active && (
            <button
              className="text-sm text-teal-400"
              onClick={() => setSelected("")}
            >
              Clear filter
            </button>
          )}
          <Link
            className="flex items-center gap-1 text-sm text-teal-400"
            to="/incidents"
          >
            View all <ArrowUpRight size={16} />
          </Link>
        </div>
        {shown.length === 0 ? (
          <p role="status" className="p-8 text-center text-slate-400">
            {active
              ? "No recent incidents at this severity."
              : "No recent incidents."}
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
                {shown.map((incident) => (
                  <tr key={incident._id} className="border-t border-slate-800">
                    <td className="px-6 py-4 font-medium">{incident.title}</td>

                    <td
                      data-label="Service"
                      className="px-6 py-4 text-slate-400"
                    >
                      {incident.service?.name || "Unknown service"}
                    </td>

                    <td data-label="Severity" className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${severityStyles[incident.severity]}`}
                      >
                        {incident.severity}
                      </span>
                    </td>

                    <td data-label="Status" className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[incident.status]}`}
                      >
                        {incident.status}
                      </span>
                    </td>

                    <td
                      data-label="Created"
                      className="whitespace-nowrap px-6 py-4 text-slate-400"
                    >
                      {formatDate(incident.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
