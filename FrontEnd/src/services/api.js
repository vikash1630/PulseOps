const API_BASE_URL = import.meta.env.VITE_API_URL;

const api = async (endpoint, options = {}) => {
  const isFormData = options.body instanceof FormData;

  const headers = {
    Accept: "application/json",
    ...options.headers
  };

  if (options.body && !isFormData) {
    headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include"
  });

  const data = response.status === 204
    ? null
    : await response.json();

  if (!response.ok) {
    throw new Error(data?.message || "Something went wrong");
  }

  return data;
};

export default api;