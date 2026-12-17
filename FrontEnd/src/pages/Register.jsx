
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Activity, Building2, User, Mail, Lock } from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    workspaceName: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await register({
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
        workspaceName: formData.workspaceName.trim()
      });

      navigate("/dashboard", { replace: true });

    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-700 bg-slate-800 py-3 pl-11 pr-4 text-white outline-none transition placeholder:text-slate-500 focus:border-teal-500 disabled:opacity-60";

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">

      <div className="w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-7 shadow-2xl md:p-9">

        {/* Brand */}
        <div className="mb-8 text-center">

          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-500/10 text-teal-400">
            <Activity size={30} />
          </div>

          <h1 className="mt-4 text-3xl font-bold text-white">
            Create your workspace
          </h1>

          <p className="mt-2 text-sm text-slate-400">
            Get started with PulseOps incident management.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Full Name */}
          <div>
            <label
              htmlFor="fullName"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Your Full Name *
            </label>

            <div className="relative">
              <User
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="fullName"
                type="text"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                placeholder="Enter your full name"
                minLength={2}
                maxLength={80}
                required
                disabled={loading}
                className={inputClass}
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Email Address *
            </label>

            <div className="relative">
              <Mail
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="you@example.com"
                maxLength={254}
                required
                disabled={loading}
                className={inputClass}
              />
            </div>
          </div>

          {/* Workspace */}
          <div>
            <label
              htmlFor="workspaceName"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Workspace Name *
            </label>

            <div className="relative">
              <Building2
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="workspaceName"
                type="text"
                name="workspaceName"
                value={formData.workspaceName}
                onChange={handleChange}
                placeholder="e.g. Acme Engineering"
                minLength={2}
                maxLength={100}
                required
                disabled={loading}
                className={inputClass}
              />
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Your team's independent workspace.
            </p>
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-300"
            >
              Password *
            </label>

            <div className="relative">
              <Lock
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
              />

              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Create a secure password"
                minLength={8}
                maxLength={72}
                required
                disabled={loading}
                className={inputClass}
              />
            </div>

            <p className="mt-1 text-xs text-slate-500">
              Minimum 8 characters.
            </p>
          </div>

          {/* Error */}
          {error && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={
              loading ||
              !formData.fullName.trim() ||
              !formData.workspaceName.trim()
            }
            className="w-full rounded-lg bg-teal-600 py-3 font-semibold text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "Creating Workspace..." : "Create Account"}
          </button>

        </form>

        {/* Login Link */}
        <p className="mt-7 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-teal-400 hover:text-teal-300"
          >
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
}
