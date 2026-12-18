import {
  Activity,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  Check,
} from "lucide-react";

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

const demoCredentials = {
  email: "pulseops.demo.admin@example.com",
  password: "12345678",
};

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);

  const isDemoFilled =
    formData.email === demoCredentials.email &&
    formData.password === demoCredentials.password;

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const fillDemoCredentials = () => {
    setFormData({ ...demoCredentials });
    setVisible(false);
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-11 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-500 disabled:opacity-60";

  return (
    <div className="access">
      <div className="access-card">
        {/* Background Signal */}
        <div className="signal" aria-hidden="true">
          <svg viewBox="0 0 480 90" preserveAspectRatio="none">
            <path d="M0 48H75l8 -7 8 7H126l10 14 12 -53 16 68 13 -29H303l8 -6 7 6h29l8 12 12 -42 12 54 10 -24H480" />
          </svg>
        </div>

        {/* Header */}
        <div className="mb-7 text-center">
          <div className="brand-mark mx-auto">
            <Activity size={24} />
          </div>

          <h1 className="mt-4 text-3xl font-bold text-white">
            PulseOps
          </h1>

          <p className="mt-2 text-slate-400">
            Sign in to your workspace
          </p>
        </div>

        {/* Demo Account */}
        <div className="mb-6 rounded-xl border border-teal-500/20 bg-teal-500/5 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-teal-400" />

              <h3 className="text-sm font-semibold text-teal-400">
                Just exploring?
              </h3>
            </div>

            <span className="rounded-md border border-teal-500/20 bg-teal-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-teal-400">
              Demo
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            Explore PulseOps with a preconfigured workspace.
            No registration required.
          </p>

          {/* Demo Credentials */}
          <div className="mt-3 space-y-2 rounded-lg border border-slate-700/60 bg-slate-900/60 p-3">
            <div className="flex items-center gap-2">
              <Mail
                size={14}
                className="shrink-0 text-slate-500"
              />

              <span className="break-all font-mono text-xs text-slate-300">
                {demoCredentials.email}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <Lock
                size={14}
                className="shrink-0 text-slate-500"
              />

              <span className="font-mono text-xs text-slate-300">
                {demoCredentials.password}
              </span>
            </div>
          </div>

          {/* Autofill Button */}
          <button
            type="button"
            onClick={fillDemoCredentials}
            disabled={loading}
            className="group mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-teal-500/30 bg-teal-500/10 py-2.5 text-sm font-medium text-teal-400 transition-all duration-200 hover:border-teal-400/50 hover:bg-teal-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDemoFilled ? (
              <>
                <Check size={16} />
                Credentials Filled
              </>
            ) : (
              <>
                Use Demo Credentials

                <ArrowRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-1"
                />
              </>
            )}
          </button>
        </div>

        {/* Divider */}
        <div className="mb-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-700/70" />

          <span className="text-xs text-slate-500">
            or sign in with your account
          </span>

          <div className="h-px flex-1 bg-slate-700/70" />
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Email address
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="email"
                autoComplete="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                required
                disabled={loading}
                className={inputClass}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Password
            </label>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="password"
                type={visible ? "text" : "password"}
                autoComplete="current-password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                disabled={loading}
                className={`${inputClass} !pr-12`}
              />

              <button
                className="reveal"
                type="button"
                disabled={loading}
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => setVisible(!visible)}
              >
                {visible ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400"
            >
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 py-3 font-semibold text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Signing in...
              </>
            ) : (
              <>
                Sign In
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* Registration Link */}
        <p className="mt-7 text-center text-sm text-slate-400">
          Don't have an account?{" "}

          <Link
            to="/register"
            className="font-medium text-teal-400 transition hover:text-teal-300"
          >
            Create Workspace
          </Link>
        </p>
      </div>
    </div>
  );
}