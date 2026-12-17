import api from "./api";

export const getServices = () => {
  return api("/services");
};

export const getServiceById = (id) => {
  return api(`/services/${id}`);
};

export const createService = (serviceData) => {
  return api("/services", {
    method: "POST",
    body: JSON.stringify(serviceData)
  });
};

export const updateService = (id, serviceData) => {
  return api(`/services/${id}`, {
    method: "PATCH",
    body: JSON.stringify(serviceData)
  });
};

export const deleteService = (id) => {
  return api(`/services/${id}`, {
    method: "DELETE"
  });
};

export const generateServiceWebhook = (id) => {
  return api(`/services/${id}/webhook-secret`, {
    method: "POST"
  });
};