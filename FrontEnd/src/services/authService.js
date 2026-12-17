import api from "./api";

export const loginUser = (credentials) => {
  return api("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials)
  });
};

export const registerUser = (userData) => {
  return api("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData)
  });
};

export const logoutUser = () => {
  return api("/auth/logout", {
    method: "POST"
  });
};

export const getCurrentUser = () => {
  return api("/auth/me");
};