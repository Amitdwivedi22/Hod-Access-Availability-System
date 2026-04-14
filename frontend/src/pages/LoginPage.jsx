import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const roleOptions = [
  { value: "hod", label: "HOD" },
  { value: "faculty", label: "Faculty" },
  { value: "student", label: "Student" },
];

const roleRedirects = {
  hod: "/hod-dashboard",
  faculty: "/faculty-dashboard",
  student: "/student-dashboard",
};

export default function LoginPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isInitializing, login, user } = useAuth();
  const { pushToast } = useToast();

  const [formData, setFormData] = useState({
    role: "student",
    email: "",
    password: "",
    employeeId: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isStaffRole = formData.role === "hod" || formData.role === "faculty";

  if (!isInitializing && isAuthenticated && user?.role) {
    return <Navigate to={roleRedirects[user.role]} replace />;
  }

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.email || !formData.password) {
      return "Please fill in all required fields.";
    }
    if (isStaffRole && !formData.employeeId) {
      return "Employee ID is required for HOD and Faculty.";
    }
    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationError = validateForm();

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const loggedInUser = await login(
        formData.email,
        formData.password,
        formData.role,
        isStaffRole ? formData.employeeId : undefined
      );

      if (loggedInUser) {
        pushToast({
          title: "Login successful",
          message: `Welcome back, ${loggedInUser.name}.`,
          variant: "success",
        });
        navigate(roleRedirects[loggedInUser.role] || "/");
      }
    } catch (error) {
      const serverMessage = error.response?.data?.message || error.message || "An error occurred during login.";
      setErrorMessage(serverMessage);
      pushToast({
        title: "Login failed",
        message: serverMessage,
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[linear-gradient(120deg,rgba(3,7,18,0.92),rgba(12,29,46,0.84)),url('https://gmu.ac.in/assets/imgs/gmu_top.jpg')] bg-cover bg-center text-white">
      <Navbar />

      <div className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-4 py-24 sm:px-6 lg:px-8">

        <div className="w-full max-w-2xl">
          <Link to="/" className="mb-6 inline-flex items-center text-sm font-medium text-slate-300 hover:text-white transition">
            &larr; Back to Home
          </Link>
          <AuthCard
            eyebrow="Login"
            title="Access your account"
            subtitle="Select your role and enter your credentials."
            footer={
              <div className="flex flex-col space-y-4">
                <p className="text-sm text-slate-400">
                  Don't have an account?{" "}
                  <Link to="/register" className="font-semibold text-amber-200 transition hover:text-white">
                    Register here
                  </Link>
                </p>
              </div>
            }
          >
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-5">
                <FormInput
                  label="Role"
                  name="role"
                  type="select"
                  value={formData.role}
                  onChange={handleChange}
                  options={roleOptions}
                  required
                />

                <FormInput
                  label={isStaffRole ? "Professional Email ID" : "Email ID"}
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter your email"
                  required
                />

                {isStaffRole && (
                  <FormInput
                    label="Employee ID"
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleChange}
                    placeholder="Enter your Employee ID"
                    required={isStaffRole}
                  />
                )}

                <FormInput
                  label="Password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                />

                <div className="flex justify-end -mt-2">
                  <Link
                    to="/forgot-password"
                    className="text-sm font-medium text-amber-200 hover:text-white transition"
                  >
                    Forgot Password?
                  </Link>
                </div>
              </div>

              {errorMessage ? (
                <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                  {errorMessage}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-[#d8a341] px-5 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-950 transition hover:bg-[#e7b85a] hover:shadow-lg hover:shadow-[#e7b85a]/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Authenticating..." : "Sign In"}
              </button>
            </form>
          </AuthCard>
        </div>
      </div>
    </main>
  );
}
