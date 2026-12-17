
import { useState } from "react";
import {
    NavLink,
    Outlet,
    useNavigate
} from "react-router-dom";

import {
    LayoutDashboard,
    Boxes,
    AlertTriangle,
    Users,
    LogOut,
    Menu,
    X,
    Activity,
    ChevronLeft,
    ChevronRight,
    ChevronDown,
    Building2,
    Mail,
    ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const navItems = [
    {
        name: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard
    },
    {
        name: "Services",
        path: "/services",
        icon: Boxes
    },
    {
        name: "Incidents",
        path: "/incidents",
        icon: AlertTriangle
    },
    {
        name: "Team",
        path: "/team",
        icon: Users
    }
];

// Sidebar component is outside AppLayout
function SidebarContent({
    user,
    collapsed,
    mobile,
    onToggleCollapse,
    onCloseMobile,
    onNavigate,
    onLogout,
    logoutError,
    profileOpen,
    onToggleProfile
}) {
    const compact = collapsed && !mobile;

    const workspaceName =
        user?.workspace?.name || "My Workspace";

    return (
        <div className="relative flex h-full flex-col overflow-visible">

            
            {/* Brand Header */}
            <div
                className={`flex h-20 shrink-0 items-center border-b border-slate-800 ${compact
                        ? "justify-center px-2"
                        : "justify-between px-5"
                    }`}
            >
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-400">
                        <Activity size={23} />
                    </div>

                    {!compact && (
                        <div className="min-w-0">
                            <h1 className="text-xl font-bold tracking-tight text-white">
                                PulseOps
                            </h1>
                            <p className="text-xs text-slate-500">
                                Incident Management
                            </p>
                        </div>
                    )}
                </div>

                {mobile && (
                    <button
                        type="button"
                        onClick={onCloseMobile}
                        aria-label="Close navigation"
                        className="cursor-pointer rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                        <X size={21} />
                    </button>
                )}

                {!mobile && !compact && (
                    <button
                        type="button"
                        onClick={onToggleCollapse}
                        title="Collapse sidebar"
                        className="cursor-pointer rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-teal-400"
                    >
                        <ChevronLeft size={19} />
                    </button>
                )}
            </div>

            {/* Collapsed Toggle — only visible when collapsed */}
            {/* Collapsed Sidebar Toggle */}
{compact && !mobile && (
  <div className="relative flex h-11 shrink-0 items-center justify-center border-b border-slate-800">
    <button
      type="button"
      onClick={onToggleCollapse}
      title="Expand sidebar"
      aria-label="Expand sidebar"
      className="absolute right-0 top-1/2 z-50 flex h-8 w-8 translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-400 shadow-lg transition hover:border-teal-500 hover:bg-teal-500/10 hover:text-teal-400"
    >
      <ChevronRight size={18} />
    </button>
  </div>
)}

            {/* Workspace */}
            <div className="shrink-0 border-b border-slate-800 p-4">
                {compact ? (
                    <div
                        title={workspaceName}
                        className="flex justify-center text-slate-400"
                    >
                        <Building2 size={21} />
                    </div>
                ) : (
                    <div className="rounded-xl bg-slate-800/50 p-3">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                            <Building2 size={14} />
                            <span className="font-medium uppercase tracking-wider">
                                Workspace
                            </span>
                        </div>

                        <p className="mt-2 truncate text-sm font-semibold text-white">
                            {workspaceName}
                        </p>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-2 overflow-y-auto p-3">
                {!compact && (
                    <p className="mb-4 px-3 pt-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        Main Menu
                    </p>
                )}

                {navItems.map(({ name, path, icon: Icon }) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === "/dashboard"}
                        onClick={onNavigate}
                        title={compact ? name : undefined}
                        className={({ isActive }) =>
                            `group flex items-center rounded-xl py-3 text-sm font-medium transition-all duration-200 ${compact
                                ? "justify-center px-0"
                                : "gap-3 px-3"
                            } ${isActive
                                ? "bg-teal-500/10 text-teal-400 shadow-sm"
                                : "text-slate-400 hover:bg-slate-800 hover:text-white"
                            }`
                        }
                    >
                        <Icon
                            size={20}
                            className="shrink-0 transition-transform duration-200 group-hover:scale-110"
                        />

                        {!compact && (
                            <>
                                <span className="flex-1">{name}</span>

                                <span className="h-1.5 w-1.5 rounded-full bg-teal-400 opacity-0 transition group-[.active]:opacity-100" />
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* User Section */}
            <div className="relative shrink-0 border-t border-slate-800 p-3">

                {/* Profile Trigger */}
                <button
                    type="button"
                    onClick={onToggleProfile}
                    title={compact ? "View profile" : undefined}
                    aria-expanded={profileOpen}
                    className={`flex w-full cursor-pointer items-center rounded-xl p-2 text-left transition hover:bg-slate-800 ${compact ? "justify-center" : "gap-3"
                        }`}
                >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-teal-500/20 bg-teal-500/10 text-sm font-bold text-teal-400">
                        {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    {!compact && (
                        <>
                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-white">
                                    {user?.fullName || "User"}
                                </p>

                                <p className="truncate text-xs capitalize text-slate-500">
                                    {user?.role || "Member"}
                                </p>
                            </div>

                            <ChevronDown
                                size={17}
                                className={`shrink-0 text-slate-500 transition-transform ${profileOpen ? "rotate-180" : ""
                                    }`}
                            />
                        </>
                    )}
                </button>

                {/* Profile Popover */}
                {profileOpen && (
                    <div
                        className={`absolute z-50 rounded-xl border border-slate-700 bg-slate-900 p-4 shadow-2xl ${compact
                                ? "bottom-2 left-full ml-3 w-64"
                                : "bottom-20 left-3 right-3"
                            }`}
                    >
                        <div className="mb-4 flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-500/10 text-lg font-bold text-teal-400">
                                {user?.fullName?.charAt(0)?.toUpperCase() || "U"}
                            </div>

                            <div className="min-w-0">
                                <p className="truncate text-sm font-semibold text-white">
                                    {user?.fullName || "User"}
                                </p>
                                <p className="text-xs capitalize text-teal-400">
                                    {user?.role || "Member"}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-3 border-t border-slate-800 py-3">
                            <div className="flex items-start gap-3">
                                <Mail
                                    size={16}
                                    className="mt-0.5 shrink-0 text-slate-500"
                                />

                                <p className="break-all text-xs text-slate-300">
                                    {user?.email || "No email available"}
                                </p>
                            </div>

                            <div className="flex items-start gap-3">
                                <Building2
                                    size={16}
                                    className="mt-0.5 shrink-0 text-slate-500"
                                />

                                <p className="break-words text-xs text-slate-300">
                                    {workspaceName}
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                <ShieldCheck
                                    size={16}
                                    className="shrink-0 text-slate-500"
                                />

                                <p className="text-xs capitalize text-slate-300">
                                    {user?.role || "Member"} account
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-slate-800 pt-3">
                            <p className="text-xs text-slate-500">
                                Signed in to PulseOps
                            </p>
                        </div>
                    </div>
                )}

                {/* Logout Error */}
                {logoutError && (
                    <p className="mb-2 px-2 text-xs text-red-400">
                        {logoutError}
                    </p>
                )}

                {/* Logout */}
                <button
                    type="button"
                    onClick={onLogout}
                    title={compact ? "Logout" : undefined}
                    className={`mt-2 flex w-full cursor-pointer items-center rounded-xl py-3 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 ${compact ? "justify-center px-0" : "gap-3 px-3"
                        }`}
                >
                    <LogOut size={19} className="shrink-0" />

                    {!compact && <span>Logout</span>}
                </button>

            </div>
        </div>
    );
}

export default function AppLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    const handleLogout = async () => {
        try {
            setLogoutError("");
            await logout();

            navigate("/login", { replace: true });

        } catch (error) {
            setLogoutError(error.message || "Logout failed");
        }
    };

    const closeMobile = () => {
        setMobileOpen(false);
        setProfileOpen(false);
    };

    return (
        <div className="min-h-screen bg-slate-950">

            {/* Desktop Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-slate-800 bg-slate-900 transition-[width] duration-300 ease-in-out md:flex ${collapsed ? "w-20" : "w-64"
                    }`}
            >
                <SidebarContent
                    user={user}
                    collapsed={collapsed}
                    mobile={false}
                    onToggleCollapse={() => {
                        setCollapsed((previous) => !previous);
                        setProfileOpen(false);
                    }}
                    onNavigate={() => setProfileOpen(false)}
                    onLogout={handleLogout}
                    logoutError={logoutError}
                    profileOpen={profileOpen}
                    onToggleProfile={() => setProfileOpen((previous) => !previous)}
                />
            </aside>

            {/* Mobile Header */}
            <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-900/95 px-5 backdrop-blur md:hidden">

                <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-500/10 text-teal-400">
                        <Activity size={21} />
                    </div>

                    <div>
                        <h1 className="text-base font-bold text-white">
                            PulseOps
                        </h1>
                        <p className="text-[10px] text-slate-500">
                            Incident Management
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={() => setMobileOpen(true)}
                    aria-label="Open navigation"
                    className="cursor-pointer rounded-lg p-2 text-slate-300 transition hover:bg-slate-800 hover:text-teal-400"
                >
                    <Menu size={23} />
                </button>
            </header>

            {/* Mobile Sidebar and Backdrop */}
            {mobileOpen && (
                <div className="fixed inset-0 z-40 md:hidden">

                    {/* Backdrop */}
                    <button
                        type="button"
                        className="absolute inset-0 cursor-pointer bg-black/70 backdrop-blur-sm"
                        onClick={closeMobile}
                        aria-label="Close navigation backdrop"
                    />

                    {/* Drawer */}
                    <aside className="absolute inset-y-0 left-0 flex w-[min(19rem,85vw)] flex-col border-r border-slate-800 bg-slate-900 shadow-2xl">
                        <SidebarContent
                            user={user}
                            collapsed={false}
                            mobile={true}
                            onCloseMobile={closeMobile}
                            onNavigate={closeMobile}
                            onLogout={handleLogout}
                            logoutError={logoutError}
                            profileOpen={profileOpen}
                            onToggleProfile={() => setProfileOpen((previous) => !previous)}
                        />
                    </aside>
                </div>
            )}

            {/* Main Content */}
            <div
                className={`min-h-screen transition-[padding] duration-300 ease-in-out ${collapsed ? "md:pl-20" : "md:pl-64"
                    }`}
            >
                <main className="min-h-screen">
                    <Outlet />
                </main>
            </div>

        </div>
    );
}
