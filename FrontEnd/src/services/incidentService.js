import api from "./api";

export const getIncidents = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.append(key, value);
  });

  const query = params.toString();

  return api(`/incidents${query ? `?${query}` : ""}`);
};

export const getIncidentById = (id) => {
  return api(`/incidents/${id}`);
};

export const createIncident = (incidentData) => {
  return api("/incidents", {
    method: "POST",
    body: JSON.stringify(incidentData)
  });
};

export const updateIncident = (id, updates) => {
  return api(`/incidents/${id}`, {
    method: "PATCH",
    body: JSON.stringify(updates)
  });
};

export const assignIncident = (id, userId) => {
  return api(`/incidents/${id}/assign`, {
    method: "PATCH",
    body: JSON.stringify({ userId })
  });
};

export const getIncidentActivities = (id) => {
  return api(`/incidents/${id}/activities`);
};