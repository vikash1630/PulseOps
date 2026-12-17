
import { useCallback, useEffect, useState } from "react";

import {
    Users,
    RefreshCw,
    Plus,
    X,
    ShieldCheck,
    Eye,
    Pencil,
    UserX,
    Save,
    ArrowLeft
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

import {
    getWorkspaceMembers,
    getWorkspaceMemberById,
    addWorkspaceMember,
    updateWorkspaceMemberRole,
    deactivateWorkspaceMember
} from "../services/workspaceService";

const initialForm = {
    fullName: "",
    email: "",
    password: ""
};

export default function Team() {
    const { user } = useAuth();

    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    // Add member modal
    const [showAddModal, setShowAddModal] = useState(false);
    const [formData, setFormData] = useState(initialForm);
    const [formError, setFormError] = useState("");
    const [saving, setSaving] = useState(false);

    // Member details
    const [selectedMember, setSelectedMember] = useState(null);
    const [showDetails, setShowDetails] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [detailsError, setDetailsError] = useState("");

    // Role management
    const [roleDraft, setRoleDraft] = useState("engineer");
    const [roleSaving, setRoleSaving] = useState(false);

    // Member deactivation
    const [deactivating, setDeactivating] = useState(false);

    const isAdmin = user?.role === "admin";

    // Fetch all workspace members
    const fetchMembers = useCallback(async () => {
        if (!isAdmin) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await getWorkspaceMembers();

            setMembers(response.data.members || []);
        } catch (err) {
            setError(err.message || "Failed to load team members");
        } finally {
            setLoading(false);
        }
    }, [isAdmin]);

    useEffect(() => {
        fetchMembers();
    }, [fetchMembers]);

    // Add member form
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Create member
    const handleAddMember = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setFormError("");
            setSuccessMessage("");

            await addWorkspaceMember({
                fullName: formData.fullName.trim(),
                email: formData.email.trim().toLowerCase(),
                password: formData.password
            });

            setShowAddModal(false);
            setFormData(initialForm);
            setSuccessMessage("Team member added successfully.");

            await fetchMembers();

        } catch (err) {
            setFormError(err.message || "Failed to add team member");
        } finally {
            setSaving(false);
        }
    };

    // Load individual member details
    const handleViewMember = async (memberId) => {
        try {
            setShowDetails(true);
            setDetailsLoading(true);
            setDetailsError("");
            setSelectedMember(null);

            const response = await getWorkspaceMemberById(memberId);
            const member = response.data.member;

            setSelectedMember(member);
            setRoleDraft(member.role);

        } catch (err) {
            setDetailsError(err.message || "Failed to load member details");
        } finally {
            setDetailsLoading(false);
        }
    };

    // Close details
    const handleCloseDetails = () => {
        setShowDetails(false);
        setSelectedMember(null);
        setDetailsError("");
    };

    // Protect owner and current admin from role changes
    const isProtectedMember = selectedMember?.isOwner ||
        selectedMember?.email === user?.email;

    // Update member role
    const handleRoleUpdate = async () => {
        if (!selectedMember || isProtectedMember) return;

        if (roleDraft === selectedMember.role) return;

        try {
            setRoleSaving(true);
            setDetailsError("");
            setSuccessMessage("");

            await updateWorkspaceMemberRole(
                selectedMember.id,
                roleDraft
            );

            setSuccessMessage("Member role updated successfully.");

            const response = await getWorkspaceMemberById(
                selectedMember.id
            );

            setSelectedMember(response.data.member);

            await fetchMembers();

        } catch (err) {
            setDetailsError(err.message || "Failed to update role");
        } finally {
            setRoleSaving(false);
        }
    };

    // Deactivate member
    const handleDeactivate = async () => {
        if (!selectedMember || isProtectedMember) return;

        const confirmed = window.confirm(
            `Are you sure you want to deactivate ${selectedMember.fullName}?\n\nThis member will no longer be able to log in. Historical records will be preserved.`
        );

        if (!confirmed) return;

        try {
            setDeactivating(true);
            setDetailsError("");
            setSuccessMessage("");

            await deactivateWorkspaceMember(selectedMember.id);

            setSuccessMessage(
                `${selectedMember.fullName} was deactivated successfully.`
            );

            const response = await getWorkspaceMemberById(
                selectedMember.id
            );

            setSelectedMember(response.data.member);

            await fetchMembers();

        } catch (err) {
            setDetailsError(err.message || "Failed to deactivate member");
        } finally {
            setDeactivating(false);
        }
    };

    const activeMembers = members.filter(
        (member) => member.isActive
    ).length;

    const inactiveMembers = members.length - activeMembers;

    // Frontend visibility check; backend authorization remains authoritative
    if (!isAdmin) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center p-6">
                <div className="max-w-md rounded-xl border border-slate-800 bg-slate-900 p-8 text-center">
                    <ShieldCheck size={40} className="mx-auto text-red-400" />

                    <h1 className="mt-4 text-xl font-semibold text-white">
                        Admin access required
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        You don't have permission to manage workspace members.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-6 md:p-10">

            {/* Header */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-2 text-teal-400">
                        <Users size={18} />
                        <span className="text-sm font-medium">Workspace</span>
                    </div>

                    <h1 className="mt-2 text-3xl font-bold text-white">
                        Team Management
                    </h1>

                    <p className="mt-2 text-sm text-slate-400">
                        Manage workspace members and their access.
                    </p>
                </div>

                <div className="flex gap-3">
                    <button
                        type="button"
                        onClick={fetchMembers}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
                    >
                        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={() => {
                            setFormData(initialForm);
                            setFormError("");
                            setShowAddModal(true);
                        }}
                        className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-teal-500"
                    >
                        <Plus size={17} />
                        Add Member
                    </button>
                </div>
            </div>

            {/* Success */}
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

            {/* Summary */}
            <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-sm text-slate-400">Total Members</p>
                    <p className="mt-2 text-3xl font-bold text-white">
                        {loading ? "—" : members.length}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-sm text-slate-400">Active Members</p>
                    <p className="mt-2 text-3xl font-bold text-teal-400">
                        {loading ? "—" : activeMembers}
                    </p>
                </div>

                <div className="rounded-xl border border-slate-800 bg-slate-900 p-5">
                    <p className="text-sm text-slate-400">Inactive Members</p>
                    <p className="mt-2 text-3xl font-bold text-slate-400">
                        {loading ? "—" : inactiveMembers}
                    </p>
                </div>
            </div>

            {/* Members Table */}
            <section className="overflow-hidden rounded-xl border border-slate-800 bg-slate-900">

                <div className="border-b border-slate-800 p-5">
                    <h2 className="font-semibold text-white">
                        Workspace Members
                    </h2>

                    <p className="mt-1 text-sm text-slate-400">
                        All registered members in your workspace.
                    </p>
                </div>

                {loading ? (
                    <div className="p-12 text-center text-slate-400">
                        Loading team members...
                    </div>
                ) : error ? (
                    <div className="p-8 text-center">
                        <p className="text-red-400">{error}</p>

                        <button
                            type="button"
                            onClick={fetchMembers}
                            className="mt-4 text-sm text-teal-400 hover:underline"
                        >
                            Try again
                        </button>
                    </div>
                ) : members.length === 0 ? (
                    <div className="p-12 text-center text-slate-400">
                        No team members found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-slate-800/50 text-slate-400">
                                <tr>
                                    <th className="px-5 py-4">Member</th>
                                    <th className="px-5 py-4">Role</th>
                                    <th className="px-5 py-4">Status</th>
                                    <th className="px-5 py-4">Joined</th>
                                    <th className="px-5 py-4">Account Type</th>
                                    <th className="px-5 py-4 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {members.map((member) => (
                                    <tr
                                        key={member.id}
                                        className="border-t border-slate-800 hover:bg-slate-800/30"
                                    >
                                        <td className="px-5 py-4">
                                            <p className="font-medium text-white">
                                                {member.fullName}
                                            </p>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {member.email}
                                            </p>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${member.role === "admin"
                                                        ? "bg-purple-500/10 text-purple-400"
                                                        : "bg-blue-500/10 text-blue-400"
                                                    }`}
                                            >
                                                {member.role}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            {member.isActive ? (
                                                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs text-emerald-400">
                                                    Active
                                                </span>
                                            ) : (
                                                <span className="rounded-full bg-slate-700 px-3 py-1 text-xs text-slate-400">
                                                    Inactive
                                                </span>
                                            )}
                                        </td>

                                        <td className="whitespace-nowrap px-5 py-4 text-slate-400">
                                            {new Date(member.createdAt).toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="text-xs font-medium text-slate-300">
                                                {member.isOwner
                                                    ? "Owner / Admin"
                                                    : `Member / ${member.role === "admin" ? "Admin" : "Engineer"}`}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => handleViewMember(member.id)}
                                                title="View member details"
                                                className="rounded-lg p-2 text-slate-400 hover:bg-teal-500/10 hover:text-teal-400"
                                            >
                                                <Eye size={17} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {/* Add Member Modal */}
            {showAddModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="add-member-title"
                        className="w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-slate-800 p-6">
                            <div>
                                <h2 id="add-member-title" className="text-xl font-semibold text-white">
                                    Add Team Member
                                </h2>
                                <p className="mt-1 text-sm text-slate-400">
                                    Create an engineer account in your workspace.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    if (saving) return;
                                    setShowAddModal(false);
                                    setFormData(initialForm);
                                    setFormError("");
                                }}
                                disabled={saving}
                                aria-label="Close modal"
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleAddMember} className="space-y-5 p-6">
                            <div>
                                <label htmlFor="member-name" className="mb-2 block text-sm font-medium text-slate-300">
                                    Full Name *
                                </label>

                                <input
                                    id="member-name"
                                    name="fullName"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    minLength={2}
                                    maxLength={80}
                                    placeholder="Enter full name"
                                    required
                                    disabled={saving}
                                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                                />
                            </div>

                            <div>
                                <label htmlFor="member-email" className="mb-2 block text-sm font-medium text-slate-300">
                                    Email Address *
                                </label>

                                <input
                                    id="member-email"
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    maxLength={254}
                                    placeholder="engineer@example.com"
                                    required
                                    disabled={saving}
                                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                                />
                            </div>

                            <div>
                                <label htmlFor="member-password" className="mb-2 block text-sm font-medium text-slate-300">
                                    Initial Password *
                                </label>

                                <input
                                    id="member-password"
                                    type="password"
                                    name="password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    minLength={8}
                                    maxLength={72}
                                    placeholder="At least 8 characters"
                                    required
                                    disabled={saving}
                                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                                />

                                <p className="mt-1 text-xs text-slate-500">
                                    New members initially receive the engineer role.
                                </p>
                            </div>

                            {formError && (
                                <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                                    {formError}
                                </div>
                            )}

                            <div className="flex justify-end gap-3 border-t border-slate-800 pt-5">
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (saving) return;
                                        setShowAddModal(false);
                                        setFormData(initialForm);
                                        setFormError("");
                                    }}
                                    disabled={saving}
                                    className="rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving || !formData.fullName.trim()}
                                    className="rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-500 disabled:opacity-50"
                                >
                                    {saving ? "Adding..." : "Add Member"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Member Details Modal */}
            {showDetails && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="member-details-title"
                        className="w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"
                    >
                        <div className="flex items-center justify-between border-b border-slate-800 p-6">
                            <div>
                                <h2 id="member-details-title" className="text-xl font-semibold text-white">
                                    Member Details
                                </h2>
                                <p className="mt-1 text-sm text-slate-400">
                                    View and manage workspace access.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleCloseDetails}
                                aria-label="Close details"
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="space-y-6 p-6">
                            {detailsLoading ? (
                                <div className="py-10 text-center text-slate-400">
                                    Loading member details...
                                </div>
                            ) : detailsError && !selectedMember ? (
                                <p className="text-sm text-red-400">{detailsError}</p>
                            ) : selectedMember ? (
                                <>
                                    <div className="flex items-center gap-4">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-teal-500/10 text-xl font-bold text-teal-400">
                                            {selectedMember.fullName.charAt(0).toUpperCase()}
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="text-lg font-semibold text-white">
                                                {selectedMember.fullName}
                                            </h3>
                                            <p className="break-all text-sm text-slate-400">
                                                {selectedMember.email}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
                                            <p className="text-xs text-slate-500">Current Role</p>
                                            <p className="mt-2 font-medium capitalize text-white">
                                                {selectedMember.role}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
                                            <p className="text-xs text-slate-500">Account Status</p>
                                            <p className={`mt-2 font-medium ${selectedMember.isActive ? "text-emerald-400" : "text-slate-400"}`}>
                                                {selectedMember.isActive ? "Active" : "Inactive"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
                                            <p className="text-xs text-slate-500">Account Type</p>
                                            <p className="mt-2 font-medium text-white">
                                                {selectedMember.isOwner ? "Workspace Owner" : "Member"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl border border-slate-800 bg-slate-800/30 p-4">
                                            <p className="text-xs text-slate-500">Joined</p>
                                            <p className="mt-2 font-medium text-white">
                                                {new Date(selectedMember.createdAt).toLocaleDateString("en-IN")}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Role Management */}
                                    {selectedMember.isActive && !isProtectedMember && (
                                        <div className="rounded-xl border border-slate-800 p-4">
                                            <div className="mb-3 flex items-center gap-2">
                                                <Pencil size={16} className="text-teal-400" />
                                                <h3 className="font-semibold text-white">
                                                    Change Member Role
                                                </h3>
                                            </div>

                                            <select
                                                value={roleDraft}
                                                onChange={(e) => setRoleDraft(e.target.value)}
                                                disabled={roleSaving}
                                                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-3 text-white outline-none focus:border-teal-500"
                                            >
                                                <option value="engineer">Engineer</option>
                                                <option value="admin">Admin</option>
                                            </select>

                                            <button
                                                type="button"
                                                onClick={handleRoleUpdate}
                                                disabled={roleSaving || roleDraft === selectedMember.role}
                                                className="mt-3 flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                <Save size={16} />
                                                {roleSaving ? "Updating..." : "Save Role"}
                                            </button>
                                        </div>
                                    )}

                                    {/* Protected Account Information */}
                                    {selectedMember.isOwner && (
                                        <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-400">
                                            <ShieldCheck size={17} className="mb-2" />
                                            Workspace owner accounts cannot be demoted or deactivated.
                                        </div>
                                    )}

                                    {!selectedMember.isOwner &&
                                        selectedMember.email === user?.email && (
                                            <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-400">
                                                You cannot change or deactivate your own account through this interface.
                                            </div>
                                        )}

                                    {detailsError && (
                                        <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                                            {detailsError}
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="flex flex-wrap justify-between gap-3 border-t border-slate-800 pt-5">
                                        <button
                                            type="button"
                                            onClick={handleCloseDetails}
                                            className="flex items-center gap-2 rounded-lg border border-slate-700 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
                                        >
                                            <ArrowLeft size={16} />
                                            Close
                                        </button>

                                        {selectedMember.isActive && !isProtectedMember && (
                                            <button
                                                type="button"
                                                onClick={handleDeactivate}
                                                disabled={deactivating}
                                                className="flex items-center gap-2 rounded-lg bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/20 disabled:opacity-50"
                                            >
                                                <UserX size={16} />
                                                {deactivating ? "Deactivating..." : "Deactivate Member"}
                                            </button>
                                        )}
                                    </div>
                                </>
                            ) : null}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
