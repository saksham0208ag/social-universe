
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Globe2,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const registrationMessage = location.state?.message;

  // Remember the page the user originally wanted to visit
  const redirectTo = location.state?.from?.pathname || "/";

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      await login(email, password);

      // Redirect to the originally requested page
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to log in. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#080B18] text-white flex">

      {/* Left branding section */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden flex-col justify-between p-16">

        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/40 via-[#10152B] to-blue-900/30" />

        <div className="absolute w-96 h-96 bg-purple-600/20 blur-[120px] rounded-full -top-20 -left-20" />
        <div className="absolute w-96 h-96 bg-blue-600/20 blur-[120px] rounded-full bottom-0 right-0" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
            <Globe2 size={25} />
          </div>

          <span className="text-2xl font-bold tracking-wide">
            SOCIAL UNIVERSE
          </span>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="flex items-center gap-2 text-purple-300 mb-6">
            <Sparkles size={18} />
            <span className="text-sm font-semibold tracking-widest uppercase">
              Your world awaits
            </span>
          </div>

          <h1 className="text-5xl xl:text-6xl font-bold leading-tight mb-6">
            Every connection
            <br />
            starts with a
            <br />
            <span className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              hello.
            </span>
          </h1>

          <p className="text-gray-400 text-lg leading-relaxed">
            Discover people, explore experiences and
            create memories beyond the screen.
          </p>
        </div>

        <div className="relative z-10 text-sm text-gray-500">
          MEET. EXPLORE. CONNECT. REMEMBER.
        </div>
      </div>

      {/* Right login section */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-10">

        <div className="w-full max-w-md">

          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <Globe2 className="text-purple-400" size={30} />
            <span className="text-xl font-bold">
              SOCIAL UNIVERSE
            </span>
          </div>

          <div className="mb-8">
            <p className="text-purple-400 text-sm font-semibold mb-3">
              WELCOME BACK
            </p>

            <h2 className="text-4xl font-bold mb-3">
              Sign in
            </h2>

            <p className="text-gray-400">
              Continue your journey in Social Universe.
            </p>
          </div>

          {registrationMessage && (
            <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm text-green-300">
              {registrationMessage}
            </div>
          )}

          {error && (
            <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Email address
              </label>

              <div className="flex items-center gap-3 bg-[#151A2E] border border-white/10 rounded-xl px-4 py-3.5 focus-within:border-purple-500 transition">
                <Mail size={19} className="text-gray-500" />

                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-transparent outline-none text-white placeholder-gray-500"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-gray-300 mb-2">
                Password
              </label>

              <div className="flex items-center gap-3 bg-[#151A2E] border border-white/10 rounded-xl px-4 py-3.5 focus-within:border-purple-500 transition">
                <Lock size={19} className="text-gray-500" />

                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-transparent outline-none text-white placeholder-gray-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-500 hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 font-semibold transition shadow-lg shadow-purple-900/20 disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in"}

              {!loading && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="mt-8 text-center text-sm text-gray-400">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-purple-400 hover:text-purple-300 font-semibold"
            >
              Create account
            </Link>
          </div>

          <div className="mt-10 text-center text-xs text-gray-600">
            © 2026 Social Universe. All rights reserved.
          </div>

        </div>
      </div>
    </div>
  );
}

export default Login;
