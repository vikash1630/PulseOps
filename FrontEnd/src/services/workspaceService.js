import api from "./api";

export const getWorkspaceMembers = () => {
  return api("/workspace/members");
};

export const getWorkspaceMemberById = (id) => {
  return api(`/workspace/members/${id}`);
};

export const addWorkspaceMember = (memberData) => {
  return api("/workspace/members", {
    method: "POST",
    body: JSON.stringify(memberData)
  });
};

export const updateWorkspaceMemberRole = (id, role) => {
  return api(`/workspace/members/${id}/role`, {
    method: "PATCH",
    body: JSON.stringify({ role })
  });
};

export const deactivateWorkspaceMember = (id) => {
  return api(`/workspace/members/${id}`, {
    method: "DELETE"
  });
};