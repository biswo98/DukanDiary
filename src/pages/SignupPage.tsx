import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signUp } from "../services/supabase";
import { useAuthStore } from "../context/store";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState(1); // 1: Personal Info, 2: Security
  const navigate = useNavigate();
  const { setUser } = useAuthStore();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setIsLoading(true);

    try {
      const { user } = await signUp(email, password, fullName);
      setUser(user);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to sign up");
    } finally {
      setIsLoading(false);
    }
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (fullName && email) {
      setStep(2);
    } else {
      setError("Please fill in all fields");
    }
  };

  const passwordStrength =
    password.length >= 6 ? "strong" : password.length >= 3 ? "medium" : "weak";

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-2xl p-8 md:p-10 backdrop-blur-xl border border-white/20">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="mb-4 flex items-center justify-center gap-2">
              <div className="text-5xl">📕</div>
            </div>
            <h1 className="text-4xl font-black text-gray-900 tracking-tight">
              DukanDiary
            </h1>
            <p className="text-gray-600 mt-3 font-medium">
              {step === 1 ? "Create your account" : "Set up security"}
            </p>
          </div>

          {/* Progress Indicator */}
          <div className="flex gap-3 mb-10">
            {[1, 2].map((s) => (
              <div key={s} className="flex-1">
                <div
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    s <= step ? "bg-blue-600" : "bg-gray-200"
                  }`}
                />
                <p className="text-xs text-center mt-2 font-medium text-gray-600">
                  {s === 1 ? "Profile" : "Security"}
                </p>
              </div>
            ))}
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-lg text-sm font-medium animate-in slide-in-from-top-2 duration-300">
              <div className="flex gap-3">
                <span className="text-xl flex-shrink-0">⚠️</span>
                <div>{error}</div>
              </div>
            </div>
          )}

          {/* Step 1: Personal Information */}
          {step === 1 && (
            <form onSubmit={handleNextStep} className="space-y-6">
              {/* Full Name Input */}
              <div className="space-y-2">
                <label
                  htmlFor="fullName"
                  className="block text-sm font-semibold text-gray-800"
                >
                  Full Name
                </label>
                <div className="flex items-center gap-3 group">
                  <span className="text-xl flex-shrink-0">👤</span>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="flex-1 pr-5 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 font-medium placeholder-gray-400 transition-all duration-300 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 group-hover:border-gray-300"
                  />
                </div>
              </div>

              {/* Email Input */}
              <div className="space-y-2">
                <label
                  htmlFor="email"
                  className="block text-sm font-semibold text-gray-800"
                >
                  Email Address
                </label>
                <div className="flex items-center gap-3 group">
                  <span className="text-xl flex-shrink-0">📧</span>
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="flex-1 pr-5 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 font-medium placeholder-gray-400 transition-all duration-300 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 group-hover:border-gray-300"
                  />
                </div>
              </div>

              {/* Info Message */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-700">
                <p className="font-medium flex gap-2">
                  <span>ℹ️</span>
                  <span>Use your personal email to secure your account</span>
                </p>
              </div>

              {/* Next Button */}
              <button
                type="submit"
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-300 shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95 text-base tracking-wide flex items-center justify-center gap-2"
              >
                <span>Continue</span>
                <span>→</span>
              </button>
            </form>
          )}

          {/* Step 2: Security Setup */}
          {step === 2 && (
            <form onSubmit={handleSignup} className="space-y-6">
              {/* Password Input */}
              <div className="space-y-2">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-gray-800"
                >
                  Password
                </label>
                <div className="flex items-center gap-3 group">
                  <span className="text-xl flex-shrink-0">🔐</span>
                  <div className="relative flex-1">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full pr-14 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 font-medium placeholder-gray-400 transition-all duration-300 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 group-hover:border-gray-300"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-xl hover:scale-110 transition-transform"
                    >
                      {showPassword ? "👁️" : "👁️‍🗨️"}
                    </button>
                  </div>
                </div>

                {/* Password Strength Indicator */}
                <div className="flex gap-1">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                        password.length >= (i === 1 ? 0 : i === 2 ? 3 : 6)
                          ? passwordStrength === "strong"
                            ? "bg-green-500"
                            : passwordStrength === "medium"
                              ? "bg-yellow-500"
                              : "bg-red-500"
                          : "bg-gray-200"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-600 font-medium">
                  {password.length === 0
                    ? "Enter a password"
                    : password.length < 3
                      ? "Weak password"
                      : password.length < 6
                        ? "Medium password"
                        : "Strong password"}
                </p>
              </div>

              {/* Confirm Password Input */}
              <div className="space-y-2">
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-semibold text-gray-800"
                >
                  Confirm Password
                </label>
                <div className="flex items-center gap-3 group">
                  <span className="text-xl flex-shrink-0">🔐</span>
                  <div className="relative flex-1">
                    <input
                      id="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full pr-5 py-3.5 bg-gray-50 border-2 border-gray-200 rounded-xl text-gray-900 font-medium placeholder-gray-400 transition-all duration-300 focus:bg-white focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 group-hover:border-gray-300"
                    />
                    {confirmPassword && password === confirmPassword && (
                      <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-xl animate-bounce">
                        ✅
                      </span>
                    )}
                  </div>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-red-600 font-medium">
                    Passwords do not match
                  </p>
                )}
              </div>

              {/* Password Requirements */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-2">
                <p className="text-xs font-semibold text-gray-700">
                  Password requirements:
                </p>
                {[
                  { met: password.length >= 6, text: "At least 6 characters" },
                  { met: /[A-Z]/.test(password), text: "One uppercase letter" },
                  { met: /[0-9]/.test(password), text: "One number" },
                ].map((req, idx) => (
                  <div
                    key={idx}
                    className="flex gap-2 items-center text-xs text-gray-600"
                  >
                    <span
                      className={req.met ? "text-green-600" : "text-gray-400"}
                    >
                      {req.met ? "✓" : "○"}
                    </span>
                    <span
                      className={req.met ? "text-green-600 font-medium" : ""}
                    >
                      {req.text}
                    </span>
                  </div>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setError("");
                  }}
                  className="flex-1 px-4 py-3.5 border-2 border-gray-300 rounded-xl hover:border-gray-400 hover:bg-gray-50 transition-all duration-300 font-bold text-gray-700"
                >
                  ← Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading || password !== confirmPassword}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-400 text-white font-bold py-3.5 px-4 rounded-xl transition-all duration-300 disabled:cursor-not-allowed shadow-lg hover:shadow-2xl hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <span className="animate-spin inline-block w-5 h-5 border-2 border-white border-t-transparent rounded-full"></span>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <span>Create account</span>
                      <span>→</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Footer Link */}
          <div className="text-center mt-8 pt-8 border-t border-gray-200">
            <p className="text-gray-600 text-sm font-medium">
              Already have an account?{" "}
              <button
                onClick={() => navigate("/login")}
                className="text-blue-600 hover:text-blue-700 font-bold transition-colors hover:underline"
              >
                Sign in
              </button>
            </p>
          </div>
        </div>

        {/* Bottom Message */}
        <p className="text-center text-gray-600 text-xs font-medium mt-6">
          © 2026 DukanDiary. All rights reserved.
        </p>
      </div>
    </div>
  );
}
