import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import useDepartments from "../hooks/useDepartments";

const roleOptions = [
  { value: "hod", label: "HOD" },
  { value: "faculty", label: "Faculty" },
  { value: "student", label: "Student" },
];

const defaultFormData = {
  role: "student",
  name: "",
  email: "",
  employeeId: "",
  department: "General Administration",
  password: "",
  usn: "",
  year: "1",
  semester: "1",
};

const roleRedirects = {
  hod: "/hod-dashboard",
  faculty: "/faculty-dashboard",
  student: "/student-dashboard",
};

function RegisterPage() {
  const navigate = useNavigate();
  const { isAuthenticated, isInitializing, register, user } = useAuth();
  const { pushToast } = useToast();
  const departments = useDepartments();
  const [formData, setFormData] = useState(defaultFormData);
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isStaffRole = formData.role === "hod" || formData.role === "faculty";
  const departmentOptions = useMemo(
    () =>
      (departments.length ? departments : ["General Administration"]).map((department) => ({
        value: department,
        label: department,
      })),
    [departments]
  );

  if (!isInitializing && isAuthenticated && user?.role) {
    return <Navigate to={roleRedirects[user.role]} replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((currentData) => ({ ...currentData, [name]: value }));
  };

  const validateForm = () => {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.name || !formData.email || !formData.password || !formData.department) {
      return "Please fill in all required fields.";
    }

    if (!emailPattern.test(formData.email)) {
      return "Please enter a valid email address.";
    }

    if (isStaffRole && !formData.employeeId) {
      return "Employee ID is required for HOD and Faculty.";
    }

    if (!isStaffRole && (!formData.usn || !formData.year || !formData.semester)) {
      return "USN, Year, and Semester are required for Students.";
    }

    return "";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const validationError = validateForm();

    if (validationError) {
      setErrorMessage(validationError);
      pushToast({
        title: "Validation error",
        message: validationError,
        variant: "error",
      });
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");

    try {
      const payload = {
        role: formData.role,
        name: formData.name,
        email: formData.email,
        department: formData.department,
        password: formData.password,
        ...(isStaffRole
          ? { employeeId: formData.employeeId }
          : {
            usn: formData.usn,
            year: Number(formData.year),
            semester: Number(formData.semester),
          }),
      };

      const registeredUser = await register(payload);

      pushToast({
        title: "Registration successful",
        message: `Welcome to GM University, ${registeredUser.name}.`,
        variant: "success",
      });

      navigate(roleRedirects[registeredUser.role] || "/", { replace: true });
    } catch (error) {
      setErrorMessage(error.message || "Unable to register.");
      pushToast({
        title: "Registration failed",
        message: error.message || "Unable to register.",
        variant: "error",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[linear-gradient(120deg,rgba(3,7,18,0.92),rgba(12,29,46,0.84)),url('https://gmu.ac.in/assets/imgs/gmu_top.jpg')] bg-cover bg-center text-white">
      <Navbar />

      <div className="mx-auto flex min-h-screen max-w-7xl items-center justify-center px-4 py-24 sm:px-6 lg:px-8">
        <div className="w-full max-w-3xl">
          <AuthCard
            eyebrow="Register"
            title="Create your account"
            subtitle="Choose your role and complete the role-based registration form."
            footer={
              <p className="text-sm text-slate-400">
                Already have an account?{" "}
                <Link to="/login" className="font-semibold text-amber-200 transition hover:text-white">
                  Login here
                </Link>
              </p>
            }
          >
            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="grid gap-5 md:grid-cols-2">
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
                  label="Full Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <FormInput
                  label={isStaffRole ? "Professional Email ID" : "College Email ID"}
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Enter email"
                  required
                />
                <FormInput
                  label="Department"
                  name="department"
                  type="select"
                  value={formData.department}
                  onChange={handleChange}
                  options={departmentOptions}
                  required
                />
              </div>

              {isStaffRole ? (
                <div className="grid gap-5 md:grid-cols-2">
                  <FormInput
                    label="Employee ID"
                    name="employeeId"
                    value={formData.employeeId}
                    onChange={handleChange}
                    placeholder="Enter employee ID"
                    required
                  />
                  <FormInput
                    label="Password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Create password"
                    required
                  />
                </div>
              ) : (
                <>
                  <div className="grid gap-5 md:grid-cols-2">
                    <FormInput
                      label="USN"
                      name="usn"
                      value={formData.usn}
                      onChange={handleChange}
                      placeholder="Enter USN"
                      required
                    />
                    <FormInput
                      label="Password"
                      name="password"
                      type="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Create password"
                      required
                    />
                  </div>
                  <div className="grid gap-5 md:grid-cols-2">
                    <FormInput
                      label="Year"
                      name="year"
                      type="number"
                      value={formData.year}
                      onChange={handleChange}
                      min="1"
                      max="6"
                      required
                    />
                    <FormInput
                      label="Semester"
                      name="semester"
                      type="number"
                      value={formData.semester}
                      onChange={handleChange}
                      min="1"
                      max="12"
                      required
                    />
                  </div>
                </>
              )}

              {errorMessage ? (
                <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                  {errorMessage}
                </div>
              ) : null}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full rounded-2xl bg-[#d8a341] px-5 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-950 transition hover:bg-[#e7b85a] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? "Creating account..." : "Register"}
              </button>
            </form>
          </AuthCard>
        </div>
      </div>
    </main>
  );
}

export default RegisterPage;
