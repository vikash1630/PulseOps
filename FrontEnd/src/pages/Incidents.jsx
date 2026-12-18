import { Search as SearchIcon } from "lucide-react";
import Dialog from "../components/Dialog";
import { useCallback, useEffect, useState } from "react";

import {
  AlertTriangle,
  RefreshCw,
  Filter,
  Plus,
  X,
  Eye,
  Pencil,
  UserRound,
  Clock,
  ArrowLeft,
  Save,
} from "lucide-react";

import {
  getIncidents,
  getIncidentById,
  createIncident,
  updateIncident,
  assignIncident,
  getIncidentActivities,
} from "../services/incidentService";

import { getServices } from "../services/serviceService";
import { getWorkspaceMembers } from "../services/workspaceService";
import { useAuth } from "../context/AuthContext";

// Badge styles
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

const initialCreateData = {
  title: "",
  description: "",
  severity: "medium",
  serviceId: "",
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const formatDateTime = (date) =>
  new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const titleCase = (value = "") =>
  value.charAt(0).toUpperCase() + value.slice(1);

// Reusable badge
const Badge = ({ value, styles }) => (
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${
      styles[value] || "bg-slate-700 text-slate-300"
    }`}
  >
    {value}
  </span>
);

export default function Incidents() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");

  // Main data
  const [incidents, setIncidents] = useState([]);
  const [services, setServices] = useState([]);
  const [members, setMembers] = useState([]);

  // Filters
  const [filters, setFilters] = useState({
    status: "",
    severity: "",
    serviceId: "",
  });

  // Loading and messages
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [metadataError, setMetadataError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Create incident modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [createData, setCreateData] = useState(initialCreateData);

  // Incident details and activity timeline
  const [showDetails, setShowDetails] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [activities, setActivities] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [detailMode, setDetailMode] = useState("view");

  // Edit incident
  const [editData, setEditData] = useState({
    title: "",
    description: "",
    severity: "medium",
    status: "open",
  });
  const [editSaving, setEditSaving] = useState(false);

  // Assignment
  const [selectedAssignee, setSelectedAssignee] = useState("");
  const [assignSaving, setAssignSaving] = useState(false);

  const activeServices = services.filter((service) => service.isActive);

  const isAdmin = user?.role === "admin";

  // Fetch incidents using server-side filters
  const fetchIncidents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getIncidents(filters);

      setIncidents(response.data.incidents || []);
    } catch (err) {
      setError(err.message || "Failed to load incidents");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchIncidents();
  }, [fetchIncidents]);

  // Fetch service and member options
  useEffect(() => {
    let active = true;

    const loadMetadata = async () => {
      try {
        setMetadataError("");

        const serviceResponse = await getServices();

        if (active) {
          setServices(serviceResponse.data.services || []);
        }
      } catch (err) {
        if (active) {
          setMetadataError(err.message || "Failed to load services");
        }
      }

      // Current backend exposes the member-list endpoint to admins only
      if (user?.role === "admin") {
        try {
          const memberResponse = await getWorkspaceMembers();

          if (active) {
            setMembers(
              (memberResponse.data.members || []).filter(
                (member) => member.isActive,
              ),
            );
          }
        } catch (err) {
          if (active) {
            setMetadataError(`Could not load team members: ${err.message}`);
          }
        }
      }
    };

    loadMetadata();

    return () => {
      active = false;
    };
  }, [user?.role]);

  // Open create modal
  const handleOpenCreate = () => {
    setCreateData({
      ...initialCreateData,
      serviceId: activeServices[0]?._id || "",
    });

    setCreateError("");
    setShowCreateModal(true);
  };

  // Close create modal
  const handleCloseCreate = () => {
    if (creating) return;

    setShowCreateModal(false);
    setCreateData(initialCreateData);
    setCreateError("");
  };

  // Handle create form changes
  const handleCreateChange = (e) => {
    const { name, value } = e.target;

    setCreateData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create incident
  const handleCreateIncident = async (e) => {
    e.preventDefault();

    try {
      setCreating(true);
      setCreateError("");
      setSuccessMessage("");

      await createIncident({
        ...createData,
        title: createData.title.trim(),
        description: createData.description.trim(),
      });

      setShowCreateModal(false);
      setCreateData(initialCreateData);
      setSuccessMessage("Incident created successfully.");

      await fetchIncidents();
    } catch (err) {
      setCreateError(err.message || "Failed to create incident");
    } finally {
      setCreating(false);
    }
  };

  // Load individual incident and its activity timeline
  const loadIncidentDetails = async (id) => {
    try {
      setDetailsLoading(true);
      setDetailsError("");
      setSelectedIncident(null);
      setActivities([]);

      const incidentResponse = await getIncidentById(id);

      setSelectedIncident(incidentResponse.data.incident);

      try {
        const activityResponse = await getIncidentActivities(id);
        setActivities(activityResponse.activities || []);
      } catch (activityError) {
        setDetailsError(
          `Incident loaded, but its activity timeline could not be loaded: ${activityError.message}`,
        );
      }
    } catch (err) {
      setDetailsError(err.message || "Failed to load incident");
    } finally {
      setDetailsLoading(false);
    }
  };

  // Open details modal
  const handleViewIncident = async (id) => {
    setShowDetails(true);
    setDetailMode("view");
    await loadIncidentDetails(id);
  };

  // Close details modal
  const handleCloseDetails = () => {
    setShowDetails(false);
    setSelectedIncident(null);
    setActivities([]);
    setDetailsError("");
    setDetailMode("view");
  };

  // Open edit mode
  const handleOpenEdit = () => {
    if (!selectedIncident) return;

    setEditData({
      title: selectedIncident.title || "",
      description: selectedIncident.description || "",
      severity: selectedIncident.severity,
      status: selectedIncident.status,
    });

    setDetailsError("");
    setDetailMode("edit");
  };

  // Handle edit form changes
  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Update incident
  const handleUpdateIncident = async (e) => {
    e.preventDefault();

    if (!selectedIncident) return;

    try {
      setEditSaving(true);
      setDetailsError("");
      setSuccessMessage("");

      await updateIncident(selectedIncident._id, {
        ...editData,
        title: editData.title.trim(),
        description: editData.description.trim(),
      });

      setSuccessMessage("Incident updated successfully.");

      await fetchIncidents();
      await loadIncidentDetails(selectedIncident._id);

      setDetailMode("view");
    } catch (err) {
      setDetailsError(err.message || "Failed to update incident");
    } finally {
      setEditSaving(false);
    }
  };

  // Open assignment mode
  const handleOpenAssign = () => {
    if (!selectedIncident) return;

    if (members.length === 0) {
      setDetailsError("No active workspace members are available.");
      return;
    }

    setSelectedAssignee(selectedIncident.assignedTo?._id || "");

    setDetailsError("");
    setDetailMode("assign");
  };

  // Assign incident
  const handleAssignIncident = async (e) => {
    e.preventDefault();

    if (!selectedIncident || !selectedAssignee) {
      setDetailsError("Please select a team member.");
      return;
    }

    try {
      setAssignSaving(true);
      setDetailsError("");
      setSuccessMessage("");

      await assignIncident(selectedIncident._id, selectedAssignee);

      setSuccessMessage("Incident assigned successfully.");

      await fetchIncidents();
      await loadIncidentDetails(selectedIncident._id);

      setDetailMode("view");
    } catch (err) {
      setDetailsError(err.message || "Failed to assign incident");
    } finally {
      setAssignSaving(false);
    }
  };

  // Filter changes
  const handleFilterChange = (e) => {
    const { name, value } = e.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Clear filters
  const clearFilters = () => {
    setFilters({
      status: "",
      severity: "",
      serviceId: "",
    });
  };

  const term = query.trim().toLowerCase();
  const results = term
    ? incidents.filter((item) =>
        [
          item.title,
          item.description,
          item.service?.name,
          item.assignedTo?.fullName,
        ].some((value) => value?.toLowerCase().includes(term)),
      )
    : incidents;
  return (
    <div className="page">
      {/* Header */}
      <div className="page-head mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-400">
            <AlertTriangle size={18} />
            <span className="text-sm font-medium">Operations</span>
          </div>

          <h1 className="mt-2 text-3xl font-bold text-white">Incidents</h1>

          <p className="mt-2 text-sm text-slate-400">
            Monitor, assign and manage incidents reported by your applications.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={fetchIncidents}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleOpenCreate}
            disabled={activeServices.length === 0}
            className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={17} />
            Create Incident
          </button>
        </div>
      </div>

      {!loading && !metadataError && activeServices.length === 0 && (
        <p className="mb-4 text-sm text-slate-300">
          An active service is required to create an incident.
        </p>
      )}
      {/* Success Message */}
      {successMessage && (
        <div className="mb-6 flex items-center justify-between rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          {successMessage}

          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            aria-label="Dismiss success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* Metadata Error */}
      {metadataError && (
        <div className="mb-6 rounded-lg border border-yellow-500/20 bg-yellow-500/10 px-4 py-3 text-sm text-yellow-400">
          {metadataError}
        </div>
      )}

      {/* Filters */}
      <section className="mb-6 rounded-xl border border-slate-800 bg-slate-900 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Filter size={17} className="text-teal-400" />

          <h2 className="font-semibold text-white">Filter Incidents</h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="status-filter"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              Status
            </label>

            <select
              id="status-filter"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none focus:border-teal-500"
            >
              <option value="">All statuses</option>
              <option value="open">Open</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="investigating">Investigating</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="severity-filter"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              Severity
            </label>

            <select
              id="severity-filter"
              name="severity"
              value={filters.severity}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none focus:border-teal-500"
            >
              <option value="">All severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label
              htmlFor="service-filter"
              className="mb-2 block text-xs font-medium text-slate-400"
            >
              Service
            </label>

            <select
              id="service-filter"
              name="serviceId"
              value={filters.serviceId}
              onChange={handleFilterChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2.5 text-sm text-white outline-none focus:border-teal-500"
            >
              <option value="">All services</option>

              {services.map((service) => (
                <option key={service._id} value={service._id}>
                  {service.name}
                  {!service.isActive ? " (Inactive)" : ""}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => {
                setQuery("");
                clearFilters();
              }}
              className="w-full rounded-lg border border-slate-700 px-3 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </section>

      {/* Incident Count */}
      <div className="mb-4 flex flex-wrap gap-3 items-center justify-between">
        <p className="text-sm text-slate-400">
          {loading
            ? "Loading incidents..."
            : `${results.length} of ${incidents.length} incidents`}
        </p>
        <label className="finder">
          <SearchIcon size={17} aria-hidden="true" />
          <input
            type="search"
            aria-label="Search incidents, services or assignees"
            placeholder="Search incidents…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
      </div>

      {/* Incidents Table */}
      <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        {loading ? (
          <div className="p-12 text-center text-slate-400">
            Loading incidents...
          </div>
        ) : error ? (
          <div className="p-8 text-center">
            <p className="text-red-400">{error}</p>

            <button
              type="button"
              onClick={fetchIncidents}
              className="mt-4 text-sm text-teal-400 hover:underline"
            >
              Try again
            </button>
          </div>
        ) : incidents.length === 0 ? (
          <div className="flex flex-col items-center p-12 text-center">
            <AlertTriangle size={36} className="text-slate-600" />

            <p className="mt-4 font-medium text-white">No incidents found</p>

            <p className="mt-1 text-sm text-slate-400">
              Try changing your filters or create a new incident.
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="p-8 text-center text-slate-400" role="status">
            No matching incidents.{" "}
            <button
              type="button"
              className="text-teal-400"
              onClick={() => setQuery("")}
            >
              Clear search
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-800/50 text-slate-400">
                <tr>
                  <th className="px-5 py-4">Incident</th>
                  <th className="px-5 py-4">Service</th>
                  <th className="px-5 py-4">Severity</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Assigned To</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody>
                {results.map((incident) => (
                  <tr
                    key={incident._id}
                    className="border-t border-slate-800 transition hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4">
                      <p className="max-w-xs font-medium text-white">
                        <button
                          type="button"
                          className="record-link"
                          onClick={() => handleViewIncident(incident._id)}
                        >
                          {incident.title}
                        </button>
                      </p>

                      <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                        {incident.description || "No description"}
                      </p>
                    </td>

                    <td
                      data-label="Service"
                      className="px-5 py-4 text-slate-300"
                    >
                      {incident.service?.name || "Unknown service"}
                    </td>

                    <td data-label="Severity" className="px-5 py-4">
                      <Badge
                        value={incident.severity}
                        styles={severityStyles}
                      />
                    </td>

                    <td data-label="Status" className="px-5 py-4">
                      <Badge value={incident.status} styles={statusStyles} />
                    </td>

                    <td
                      data-label="Assigned To"
                      className="px-5 py-4 text-slate-400"
                    >
                      {incident.assignedTo?.fullName || "Unassigned"}
                    </td>

                    <td
                      data-label="Created"
                      className="whitespace-nowrap px-5 py-4 text-slate-400"
                    >
                      {formatDate(incident.createdAt)}
                    </td>

                    <td data-label="Action" className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleViewIncident(incident._id)}
                        title="View incident"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-teal-500/10 hover:text-teal-400"
                      >
                        <Eye size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* CREATE INCIDENT MODAL */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <Dialog
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-incident-title"
            className="my-auto w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 p-6">
              <div>
                <h2
                  id="create-incident-title"
                  className="text-xl font-semibold text-white"
                >
                  Create Incident
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Report an issue in one of your services.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseCreate}
                disabled={creating}
                aria-label="Close create incident form"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreateIncident} className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="incident-title"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Incident Title *
                </label>

                <input
                  id="incident-title"
                  name="title"
                  value={createData.title}
                  onChange={handleCreateChange}
                  placeholder="e.g. Payment gateway failure"
                  minLength={3}
                  maxLength={200}
                  required
                  disabled={creating}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-teal-500"
                />
              </div>

              <div>
                <label
                  htmlFor="incident-description"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Description
                </label>

                <textarea
                  id="incident-description"
                  name="description"
                  value={createData.description}
                  onChange={handleCreateChange}
                  placeholder="Describe the problem..."
                  maxLength={2000}
                  rows={4}
                  disabled={creating}
                  className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none placeholder:text-slate-500 focus:border-teal-500"
                />
              </div>

              <div>
                <label
                  htmlFor="incident-service"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Service *
                </label>

                <select
                  id="incident-service"
                  name="serviceId"
                  value={createData.serviceId}
                  onChange={handleCreateChange}
                  required
                  disabled={creating}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                >
                  <option value="">Select a service</option>

                  {activeServices.map((service) => (
                    <option key={service._id} value={service._id}>
                      {service.name} ({service.environment})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="incident-create-severity"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Severity
                </label>

                <select
                  id="incident-create-severity"
                  name="severity"
                  value={createData.severity}
                  onChange={handleCreateChange}
                  disabled={creating}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                >
                  <option value="critical">Critical</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                </select>
              </div>

              {createError && (
                <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                  {createError}
                </p>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
                <button
                  type="button"
                  onClick={handleCloseCreate}
                  disabled={creating}
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating || !createData.serviceId}
                  className="flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {creating ? "Creating..." : "Create Incident"}
                </button>
              </div>
            </form>
          </Dialog>
        </div>
      )}

      {/* INCIDENT DETAILS / EDIT / ASSIGN MODAL */}
      {showDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <Dialog
            role="dialog"
            aria-modal="true"
            aria-labelledby="incident-details-title"
            className="my-auto w-full max-w-3xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 p-6">
              <div>
                <h2
                  id="incident-details-title"
                  className="text-xl font-semibold text-white"
                >
                  {detailMode === "edit"
                    ? "Update Incident"
                    : detailMode === "assign"
                      ? "Assign Incident"
                      : "Incident Details"}
                </h2>

                <p className="mt-1 text-sm text-slate-400">
                  Review and manage incident information.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseDetails}
                aria-label="Close incident details"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto p-6">
              {detailsLoading ? (
                <div className="p-12 text-center text-slate-400">
                  Loading incident details...
                </div>
              ) : detailsError && !selectedIncident ? (
                <div className="rounded-lg bg-red-500/10 p-4 text-sm text-red-400">
                  {detailsError}
                </div>
              ) : selectedIncident ? (
                <>
                  {detailsError && (
                    <div className="mb-5 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                      {detailsError}
                    </div>
                  )}

                  {/* VIEW MODE */}
                  {detailMode === "view" && (
                    <div className="space-y-6">
                      <div>
                        <div className="mb-3 flex flex-wrap items-center gap-2">
                          <Badge
                            value={selectedIncident.severity}
                            styles={severityStyles}
                          />

                          <Badge
                            value={selectedIncident.status}
                            styles={statusStyles}
                          />
                        </div>

                        <h3 className="text-2xl font-semibold text-white">
                          {selectedIncident.title}
                        </h3>

                        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-400">
                          {selectedIncident.description ||
                            "No description provided."}
                        </p>
                      </div>

                      {/* Incident Information */}
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
                          <p className="text-xs text-slate-500">Service</p>
                          <p className="mt-2 font-medium text-white">
                            {selectedIncident.service?.name ||
                              "Unknown service"}
                          </p>
                          <p className="mt-1 text-xs capitalize text-slate-400">
                            {selectedIncident.service?.environment || ""}
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
                          <p className="text-xs text-slate-500">Assigned To</p>
                          <p className="mt-2 font-medium text-white">
                            {selectedIncident.assignedTo?.fullName ||
                              "Unassigned"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {selectedIncident.assignedTo?.email ||
                              "No assignee"}
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
                          <p className="text-xs text-slate-500">Created By</p>
                          <p className="mt-2 font-medium text-white">
                            {selectedIncident.createdBy?.fullName ||
                              "External webhook"}
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
                          <p className="text-xs text-slate-500">Created At</p>
                          <p className="mt-2 font-medium text-white">
                            {formatDateTime(selectedIncident.createdAt)}
                          </p>
                        </div>

                        {selectedIncident.resolvedAt && (
                          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 sm:col-span-2">
                            <p className="text-xs text-emerald-400">
                              Resolved At
                            </p>
                            <p className="mt-2 font-medium text-white">
                              {formatDateTime(selectedIncident.resolvedAt)}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Detail Actions */}
                      <div className="flex flex-wrap justify-end gap-3 border-t border-slate-800 pt-5">
                        <button
                          type="button"
                          onClick={handleCloseDetails}
                          className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
                        >
                          Close
                        </button>

                        <button
                          type="button"
                          onClick={handleOpenEdit}
                          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
                        >
                          <Pencil size={16} />
                          Edit Incident
                        </button>

                        {isAdmin && (
                          <button
                            type="button"
                            onClick={handleOpenAssign}
                            className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-500"
                          >
                            <UserRound size={16} />
                            Assign Incident
                          </button>
                        )}
                      </div>

                      {/* ACTIVITY TIMELINE */}
                      <section className="border-t border-slate-800 pt-6">
                        <div className="mb-5 flex items-center gap-2">
                          <Clock size={18} className="text-teal-400" />
                          <h3 className="text-lg font-semibold text-white">
                            Activity Timeline
                          </h3>
                        </div>

                        {activities.length === 0 ? (
                          <p className="rounded-lg bg-slate-800/40 p-5 text-center text-sm text-slate-400">
                            No activity records found.
                          </p>
                        ) : (
                          <div className="space-y-5">
                            {activities.map((activity) => (
                              <div
                                key={activity._id}
                                className="relative flex gap-4"
                              >
                                <div className="relative flex flex-col items-center">
                                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal-500/10 text-teal-400">
                                    <Clock size={16} />
                                  </div>

                                  <div className="absolute top-10 h-full w-px bg-slate-700" />
                                </div>

                                <div className="min-w-0 flex-1 pb-3">
                                  <p className="text-sm font-semibold text-white">
                                    {titleCase(activity.action).replaceAll(
                                      "_",
                                      " ",
                                    )}
                                  </p>

                                  <p className="mt-1 text-sm text-slate-400">
                                    {activity.details ||
                                      "Incident activity recorded"}
                                  </p>

                                  {[
                                    "status_changed",
                                    "severity_changed",
                                  ].includes(activity.action) && (
                                    <p className="mt-2 text-xs text-slate-500">
                                      {activity.oldValue || "—"}
                                      {" → "}
                                      {activity.newValue || "—"}
                                    </p>
                                  )}

                                  <p className="mt-2 text-xs text-slate-500">
                                    By{" "}
                                    {activity.performedBy?.fullName ||
                                      "External system"}
                                    {" · "}
                                    {formatDateTime(activity.createdAt)}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </section>
                    </div>
                  )}

                  {/* EDIT MODE */}
                  {detailMode === "edit" && (
                    <form onSubmit={handleUpdateIncident} className="space-y-5">
                      <div>
                        <label
                          htmlFor="edit-title"
                          className="mb-2 block text-sm font-medium text-slate-300"
                        >
                          Incident Title *
                        </label>

                        <input
                          id="edit-title"
                          name="title"
                          value={editData.title}
                          onChange={handleEditChange}
                          required
                          minLength={3}
                          maxLength={200}
                          disabled={editSaving}
                          className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="edit-description"
                          className="mb-2 block text-sm font-medium text-slate-300"
                        >
                          Description
                        </label>

                        <textarea
                          id="edit-description"
                          name="description"
                          value={editData.description}
                          onChange={handleEditChange}
                          rows={4}
                          maxLength={2000}
                          disabled={editSaving}
                          className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                        />
                      </div>

                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="edit-severity"
                            className="mb-2 block text-sm font-medium text-slate-300"
                          >
                            Severity
                          </label>

                          <select
                            id="edit-severity"
                            name="severity"
                            value={editData.severity}
                            onChange={handleEditChange}
                            disabled={editSaving}
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                          >
                            <option value="critical">Critical</option>
                            <option value="high">High</option>
                            <option value="medium">Medium</option>
                            <option value="low">Low</option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="edit-status"
                            className="mb-2 block text-sm font-medium text-slate-300"
                          >
                            Status
                          </label>

                          <select
                            id="edit-status"
                            name="status"
                            value={editData.status}
                            onChange={handleEditChange}
                            disabled={editSaving}
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                          >
                            <option value="open">Open</option>
                            <option value="acknowledged">Acknowledged</option>
                            <option value="investigating">Investigating</option>
                            <option value="resolved">Resolved</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
                        <button
                          type="button"
                          onClick={() => setDetailMode("view")}
                          disabled={editSaving}
                          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
                        >
                          <ArrowLeft size={16} />
                          Back
                        </button>

                        <button
                          type="submit"
                          disabled={editSaving || !editData.title.trim()}
                          className="flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-500 disabled:opacity-50"
                        >
                          <Save size={16} />
                          {editSaving ? "Saving..." : "Save Changes"}
                        </button>
                      </div>
                    </form>
                  )}

                  {/* ASSIGN MODE */}
                  {detailMode === "assign" && (
                    <form onSubmit={handleAssignIncident} className="space-y-5">
                      <div className="rounded-lg border border-slate-800 bg-slate-800/30 p-4">
                        <p className="text-xs text-slate-500">Incident</p>

                        <p className="mt-2 font-medium text-white">
                          {selectedIncident.title}
                        </p>
                      </div>

                      <div>
                        <label
                          htmlFor="incident-assignee"
                          className="mb-2 block text-sm font-medium text-slate-300"
                        >
                          Assign To
                        </label>

                        <select
                          id="incident-assignee"
                          value={selectedAssignee}
                          onChange={(e) => setSelectedAssignee(e.target.value)}
                          required
                          disabled={assignSaving}
                          className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                        >
                          <option value="">Select a workspace member</option>

                          {members.map((member) => (
                            <option key={member.id} value={member.id}>
                              {member.fullName} ({member.role})
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
                        <button
                          type="button"
                          onClick={() => setDetailMode("view")}
                          disabled={assignSaving}
                          className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
                        >
                          <ArrowLeft size={16} />
                          Back
                        </button>

                        <button
                          type="submit"
                          disabled={assignSaving || !selectedAssignee}
                          className="flex items-center gap-2 rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-500 disabled:opacity-50"
                        >
                          <UserRound size={16} />
                          {assignSaving ? "Assigning..." : "Assign Incident"}
                        </button>
                      </div>
                    </form>
                  )}
                </>
              ) : null}
            </div>
          </Dialog>
        </div>
      )}
    </div>
  );
}
