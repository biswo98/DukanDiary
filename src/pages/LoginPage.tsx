import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signIn } from "../services/supabase";
import { useAuthStore } from "../context/store";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const { setUser } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const { user } = await signIn(email, password);
      setUser(user);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center p-6 sm:p-8 lg:p-12">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
        {/* Left Side - Branding & Features (Hidden on mobile) */}
        <div className="hidden lg:flex flex-col justify-center space-y-12">
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <div className="text-6xl">📕</div>
              <div>
                <h1 className="text-6xl font-black text-gray-900 tracking-tight">
                  DukanDiary
                </h1>
                <p className="text-xl text-gray-600 font-medium mt-2">
                  Manage with ease
                </p>
              </div>
            </div>
            <p className="text-2xl text-gray-700 font-light leading-relaxed">
              Your complete solution for managing a small grocery store. Track
              sales, credit, expenses, and profits all in one place.
            </p>
          </div>

          {/* Features List */}
          <div className="space-y-6">
            {[
              {
                icon: "📊",
                title: "Real-time Analytics",
                desc: "Track daily sales and profits instantly",
              },
              {
                icon: "💰",
                title: "Credit Management",
                desc: "Monitor customer credit and payments",
              },
              {
                icon: "📱",
                title: "Works Offline",
                desc: "Access your data anywhere, anytime",
              },
              {
                icon: "🔒",
                title: "Secure & Private",
                desc: "Your data is encrypted and protected",
              },
            ].map((feature, idx) => (
              <div
                key={idx}
                className="flex gap-5 items-start p-6 rounded-2xl hover:bg-white/60 transition-all duration-300"
              >
                <span className="text-4xl flex-shrink-0">{feature.icon}</span>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">
                    {feature.title}
                  </h3>
                  <p className="text-base text-gray-600 mt-1">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side - Login Form */}
        <div className="w-full max-w-xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-12 md:p-16 backdrop-blur-xl border border-white/20">
            {/* Mobile Header */}
            <div className="lg:hidden text-center mb-16">
              <div className="mb-6 text-8xl inline-block">📕</div>
              <h1 className="text-5xl font-black text-gray-900 tracking-tight">
                DukanDiary
              </h1>
              <p className="text-xl text-gray-600 mt-4 font-medium">
                Welcome back
              </p>
            </div>

            {/* Desktop Header */}
            <div className="hidden lg:block text-center mb-16">
              <h2 className="text-5xl font-black text-gray-900">
                Welcome back
              </h2>
              <p className="text-xl text-gray-600 mt-4 font-medium">
                Sign in to your account
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-6 mb-10 rounded-2xl text-base font-medium animate-in slide-in-from-top-2 duration-300">
                <div className="flex gap-4">
                  <span className="text-2xl flex-shrink-0">⚠️</span>
                  <div>{error}</div>
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleLogin} className="space-y-10">
              {/* Email Input */}
              <div className="space-y-4">
                <label
                  htmlFor="email"
                  className="block text-lg font-semibold text-gray-800"
                >
                  Email Address
                </label>
                <div className="flex items-center gap-3 group">
                  <span className="text-2xl flex-shrink-0">📧</span>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="flex-1 pr-5 py-5 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg text-gray-900 font-medium placeholder-gray-400 transition-all duration-300 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 group-hover:border-gray-300"
                  />
                </div>
              </div>

              {/* Password Input */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <label
                    htmlFor="password"
                    className="block text-lg font-semibold text-gray-800"
                  >
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <div className="flex items-center gap-3 group">
                  <span className="text-2xl flex-shrink-0">🔐</span>
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="flex-1 pr-5 py-5 bg-gray-50 border-2 border-gray-200 rounded-2xl text-lg text-gray-900 font-medium placeholder-gray-400 transition-all duration-300 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 group-hover:border-gray-300"
                  />
                </div>
              </div>

              {/* Remember Me & Forgot Password */}
              <div className="flex justify-between items-center text-base">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <input type="checkbox" className="w-5 h-5 accent-blue-600" />
                  <span className="text-gray-700 font-medium group-hover:text-gray-900">
                    Remember me
                  </span>
                </label>
                <button
                  type="button"
                  className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
                  onClick={() =>
                    alert("Password reset will be implemented soon")
                  }
                >
                  Forgot password?
                </button>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-5 px-8 rounded-2xl transition-all duration-300 disabled:cursor-not-allowed shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95 text-lg tracking-wide flex items-center justify-center gap-3 mt-12"
              >
                {isLoading ? (
                  <>
                    <span className="animate-spin inline-block w-6 h-6 border-3 border-white border-t-transparent rounded-full"></span>
                    <span>Logging in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign in</span>
                    <span className="text-2xl">→</span>
                  </>
                )}
              </button>

              {/* Or Divider */}
              <div className="relative flex items-center my-10">
                <div className="flex-grow border-t-2 border-gray-200"></div>
                <span className="px-5 text-base text-gray-500 font-medium">
                  or
                </span>
                <div className="flex-grow border-t-2 border-gray-200"></div>
              </div>

              {/* Social Login Buttons */}
              <div className="grid grid-cols-2 gap-5">
                <button
                  type="button"
                  className="px-6 py-4 border-2 border-gray-200 rounded-2xl hover:border-gray-300 hover:bg-gray-50 transition-all duration-300 font-semibold text-gray-700 text-base"
                >
                  Google
                </button>
                <button
                  type="button"
                  className="px-6 py-4 border-2 border-gray-200 rounded-2xl hover:border-gray-300 hover:bg-gray-50 transition-all duration-300 font-semibold text-gray-700 text-base"
                >
                  Apple
                </button>
              </div>
            </form>

            {/* Footer Link */}
            <div className="text-center mt-14 pt-12 border-t-2 border-gray-200">
              <p className="text-gray-600 text-lg font-medium">
                New to DukanDiary?{" "}
                <button
                  onClick={() => navigate("/signup")}
                  className="text-blue-600 hover:text-blue-700 font-bold transition-colors hover:underline"
                >
                  Create account
                </button>
              </p>
            </div>
          </div>

          {/* Bottom Message */}
          <p className="text-center text-gray-600 text-base font-medium mt-10">
            © 2026 DukanDiary. All rights reserved.
          </p>
        </div>
      </div>
    </div>
  );
}
