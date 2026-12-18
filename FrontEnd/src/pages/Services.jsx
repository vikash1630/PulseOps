import { Search as SearchIcon } from "lucide-react";
import Dialog from "../components/Dialog";
import { useCallback, useEffect, useState } from "react";

import {
  Boxes,
  RefreshCw,
  Server,
  Plus,
  X,
  Pencil,
  Trash2,
  KeyRound,
  Copy,
  Check,
} from "lucide-react";

import {
  getServices,
  createService,
  updateService,
  deleteService,
  generateServiceWebhook,
} from "../services/serviceService";

import { useAuth } from "../context/AuthContext";

const environmentStyles = {
  production: "bg-emerald-500/10 text-emerald-400",
  staging: "bg-yellow-500/10 text-yellow-400",
  development: "bg-blue-500/10 text-blue-400",
};

const initialFormData = {
  name: "",
  description: "",
  environment: "production",
};

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

export default function Services() {
  const { user } = useAuth();
  const [query, setQuery] = useState("");

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Create / Edit modal
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState(null);

  const [formData, setFormData] = useState(initialFormData);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  // Deactivation
  const [deactivatingId, setDeactivatingId] = useState(null);

  // Webhook secret
  const [showWebhookModal, setShowWebhookModal] = useState(false);
  const [webhookSecret, setWebhookSecret] = useState("");
  const [webhookServiceName, setWebhookServiceName] = useState("");
  const [generatingWebhookId, setGeneratingWebhookId] = useState(null);
  const [webhookActionError, setWebhookActionError] = useState("");
  const [copyMessage, setCopyMessage] = useState("");

  // Fetch services
  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getServices();
      setServices(response.data.services);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  // Open create modal
  const handleCreateClick = () => {
    setEditingService(null);
    setFormData(initialFormData);
    setFormError("");
    setShowModal(true);
  };

  // Open edit modal
  const handleEditClick = (service) => {
    setEditingService(service);

    setFormData({
      name: service.name,
      description: service.description || "",
      environment: service.environment,
    });

    setFormError("");
    setShowModal(true);
  };

  // Close create/edit modal
  const handleCloseModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingService(null);
    setFormData(initialFormData);
    setFormError("");
  };

  // Handle form inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Create or update service
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);
      setFormError("");
      setError("");
      setSuccessMessage("");

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        environment: formData.environment,
      };

      if (editingService) {
        await updateService(editingService._id, payload);
        setSuccessMessage("Service updated successfully.");
      } else {
        await createService(payload);
        setSuccessMessage("Service created successfully.");
      }

      setShowModal(false);
      setEditingService(null);
      setFormData(initialFormData);

      await fetchServices();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Deactivate service
  const handleDeactivate = async (service) => {
    const confirmed = window.confirm(
      `Are you sure you want to deactivate "${service.name}"?\n\nHistorical incidents will be preserved, but webhook alerts will no longer be accepted.`,
    );

    if (!confirmed) return;

    try {
      setDeactivatingId(service._id);
      setError("");
      setSuccessMessage("");

      await deleteService(service._id);

      setSuccessMessage(`${service.name} was deactivated successfully.`);

      await fetchServices();
    } catch (err) {
      setError(err.message);
    } finally {
      setDeactivatingId(null);
    }
  };

  // Generate or rotate webhook secret
  const handleGenerateWebhook = async (service) => {
    const confirmed = window.confirm(
      `Generate a webhook secret for "${service.name}"?\n\nIf a secret already exists, generating a new one will immediately invalidate the previous secret.`,
    );

    if (!confirmed) return;

    try {
      setGeneratingWebhookId(service._id);
      setWebhookActionError("");
      setError("");
      setSuccessMessage("");

      const response = await generateServiceWebhook(service._id);

      if (!response?.webhookSecret) {
        throw new Error("Webhook secret was not returned by the server.");
      }

      setWebhookServiceName(service.name);
      setWebhookSecret(response.webhookSecret);
      setCopyMessage("");
      setShowWebhookModal(true);
    } catch (err) {
      setWebhookActionError(err.message);
    } finally {
      setGeneratingWebhookId(null);
    }
  };

  // Copy webhook secret
  const handleCopySecret = async () => {
    try {
      await navigator.clipboard.writeText(webhookSecret);
      setCopyMessage("Secret copied successfully.");
    } catch {
      setCopyMessage("Copy failed. Select the secret and copy it manually.");
    }
  };

  // Close webhook modal and clear the secret from UI state
  const handleCloseWebhookModal = () => {
    setShowWebhookModal(false);
    setWebhookSecret("");
    setWebhookServiceName("");
    setCopyMessage("");
  };

  const activeCount = services.filter((service) => service.isActive).length;

  const term = query.trim().toLowerCase();
  const results = term
    ? services.filter((item) =>
        [item.name, item.description, item.environment].some((value) =>
          value?.toLowerCase().includes(term),
        ),
      )
    : services;
  return (
    <div className="page">
      {/* Header */}
      <div className="page-head mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-400">
            <Boxes size={18} />
            <span className="text-sm font-medium">Infrastructure</span>
          </div>

          <h1 className="mt-2 text-3xl font-bold text-white">Services</h1>

          <p className="mt-2 text-sm text-slate-400">
            Manage the services connected to your workspace.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchServices}
            disabled={loading}
            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleCreateClick}
            className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-500"
          >
            <Plus size={17} />
            Create Service
          </button>
        </div>
      </div>

      {/* Success Message */}
      {successMessage && (
        <div className="mb-6 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          {successMessage}
        </div>
      )}

      {/* Errors */}
      {(error || webhookActionError) && (
        <div className="mb-6 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error || webhookActionError}
          <button
            type="button"
            onClick={() => {
              setError("");
              setWebhookActionError("");
            }}
            className="ml-3 underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="stats mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Total Services</p>
          <p className="mt-2 text-3xl font-bold text-white">
            {loading ? "—" : services.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
          <p className="text-sm text-slate-400">Active Services</p>
          <p className="mt-2 text-3xl font-bold text-teal-400">
            {loading ? "—" : activeCount}
          </p>
        </div>
      </div>

      {/* Services Table */}
      <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">
        <div className="list-head">
          <div>
            <h2 className="font-semibold text-white">All Services</h2>
            <p className="mt-1 text-sm text-slate-400">
              Services registered in this workspace.
            </p>
          </div>
          <label className="finder">
            <SearchIcon size={17} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search services or environments"
              placeholder="Search services or environments"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
        </div>

        {loading ? (
          <div className="p-12 text-center text-slate-400">
            Loading services...
          </div>
        ) : services.length === 0 ? (
          <div className="flex flex-col items-center p-12 text-center">
            <Server size={36} className="text-slate-600" />
            <p className="mt-4 font-medium text-white">No services found</p>
            <p className="mt-1 text-sm text-slate-400">
              Add your first service to get started.
            </p>
          </div>
        ) : results.length === 0 ? (
          <div className="p-8 text-center text-slate-400" role="status">
            No matching services.{" "}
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
                  <th className="px-5 py-4">Service</th>
                  <th className="px-5 py-4">Environment</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Created</th>
                  <th className="px-5 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody>
                {results.map((service) => (
                  <tr
                    key={service._id}
                    className="border-t border-slate-800 transition hover:bg-slate-800/30"
                  >
                    <td className="px-5 py-4">
                      <p className="font-medium text-white">{service.name}</p>
                      <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                        {service.description || "No description"}
                      </p>
                    </td>

                    <td data-label="Environment" className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${
                          environmentStyles[service.environment] ||
                          "bg-slate-800 text-slate-300"
                        }`}
                      >
                        {service.environment}
                      </span>
                    </td>

                    <td data-label="Status" className="px-5 py-4">
                      {service.isActive ? (
                        <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                          Active
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-700 px-3 py-1 text-xs text-slate-400">
                          Inactive
                        </span>
                      )}
                    </td>

                    <td
                      data-label="Created"
                      className="whitespace-nowrap px-5 py-4 text-slate-400"
                    >
                      {formatDate(service.createdAt)}
                    </td>

                    <td data-label="Actions" className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        {service.isActive ? (
                          <>
                            {/* Webhook secret - Admin only */}
                            {user?.role === "admin" && (
                              <button
                                type="button"
                                onClick={() => handleGenerateWebhook(service)}
                                disabled={generatingWebhookId === service._id}
                                title="Generate or rotate webhook secret"
                                className="rounded-lg p-2 text-slate-400 transition hover:bg-purple-500/10 hover:text-purple-400 disabled:opacity-50"
                              >
                                {generatingWebhookId === service._id ? (
                                  <RefreshCw
                                    size={17}
                                    className="animate-spin"
                                  />
                                ) : (
                                  <KeyRound size={17} />
                                )}
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={() => handleEditClick(service)}
                              title="Edit service"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-teal-500/10 hover:text-teal-400"
                            >
                              <Pencil size={17} />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDeactivate(service)}
                              disabled={deactivatingId === service._id}
                              title="Deactivate service"
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                            >
                              {deactivatingId === service._id ? (
                                <RefreshCw size={17} className="animate-spin" />
                              ) : (
                                <Trash2 size={17} />
                              )}
                            </button>
                          </>
                        ) : (
                          <span className="text-xs text-slate-600">
                            No actions available
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Service Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <Dialog
            role="dialog"
            aria-modal="true"
            aria-labelledby="service-modal-title"
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 p-6">
              <div>
                <h2
                  id="service-modal-title"
                  className="text-xl font-semibold text-white"
                >
                  {editingService ? "Edit Service" : "Create Service"}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  {editingService
                    ? "Update your service information."
                    : "Add a new service to your workspace."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseModal}
                disabled={saving}
                aria-label="Close modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              <div>
                <label
                  htmlFor="service-name"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Service Name *
                </label>
                <input
                  id="service-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Payment API"
                  minLength={2}
                  maxLength={100}
                  required
                  disabled={saving}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-500 disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="service-description"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Description
                </label>
                <textarea
                  id="service-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe what this service does..."
                  rows={3}
                  maxLength={500}
                  disabled={saving}
                  className="w-full resize-none rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-500 disabled:opacity-60"
                />
                <p className="mt-1 text-right text-xs text-slate-500">
                  {formData.description.length}/500
                </p>
              </div>

              <div>
                <label
                  htmlFor="service-environment"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Environment *
                </label>
                <select
                  id="service-environment"
                  name="environment"
                  value={formData.environment}
                  onChange={handleChange}
                  disabled={saving}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none transition focus:border-teal-500 disabled:opacity-60"
                >
                  <option value="production">Production</option>
                  <option value="staging">Staging</option>
                  <option value="development">Development</option>
                </select>
              </div>

              {formError && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  disabled={saving}
                  className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving || !formData.name.trim()}
                  className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {saving
                    ? "Saving..."
                    : editingService
                      ? "Save Changes"
                      : "Create Service"}
                </button>
              </div>
            </form>
          </Dialog>
        </div>
      )}

      {/* Webhook Secret Modal */}
      {showWebhookModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <Dialog
            role="dialog"
            aria-modal="true"
            aria-labelledby="webhook-modal-title"
            className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 p-6">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-purple-500/10 p-3 text-purple-400">
                  <KeyRound size={22} />
                </div>
                <div>
                  <h2
                    id="webhook-modal-title"
                    className="text-xl font-semibold text-white"
                  >
                    Webhook Secret Generated
                  </h2>
                  <p className="mt-1 text-sm text-slate-400">
                    {webhookServiceName}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCloseWebhookModal}
                aria-label="Close webhook secret modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-4">
                <p className="text-sm font-semibold text-amber-400">
                  Important: Copy this secret now.
                </p>
                <p className="mt-1 text-xs leading-relaxed text-amber-300/80">
                  This is the only time the original secret will be displayed.
                  Once you close this window, it cannot be retrieved. Generating
                  another secret will invalidate this one.
                </p>
              </div>

              <div>
                <label
                  htmlFor="webhook-secret"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Webhook Secret
                </label>

                <input
                  id="webhook-secret"
                  type="text"
                  readOnly
                  value={webhookSecret}
                  onFocus={(e) => e.target.select()}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 font-mono text-sm text-teal-300 outline-none"
                />

                <button
                  type="button"
                  onClick={handleCopySecret}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-teal-500"
                >
                  {copyMessage === "Secret copied successfully." ? (
                    <Check size={17} />
                  ) : (
                    <Copy size={17} />
                  )}

                  {copyMessage === "Secret copied successfully."
                    ? "Copied"
                    : "Copy Secret"}
                </button>

                {copyMessage && (
                  <p className="mt-2 text-center text-xs text-slate-400">
                    {copyMessage}
                  </p>
                )}
              </div>

              <div className="rounded-lg border border-slate-800 p-4">
                <p className="text-sm font-medium text-white">
                  Integration security
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  Store this secret securely on the customer's backend. Send it
                  through the x-webhook-secret HTTP header. Never expose it in
                  browser-side JavaScript or commit it to GitHub.
                </p>
              </div>

              <button
                type="button"
                onClick={handleCloseWebhookModal}
                className="w-full rounded-lg border border-slate-700 px-4 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
              >
                I've Saved the Secret
              </button>
            </div>
          </Dialog>
        </div>
      )}
    </div>
  );
}
