import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard from "../components/AuthCard";
import FormInput from "../components/FormInput";
import Navbar from "../components/Navbar";
import axios from "axios";

const STEPS = { EMAIL: 1, OTP: 2, RESET: 3, DONE: 4 };

export default function ForgotPasswordPage() {
    const navigate = useNavigate();

    const [step, setStep] = useState(STEPS.EMAIL);
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const clearError = () => setErrorMessage("");

    // ─── Step 1: Send OTP ───────────────────────────────────────────────────────
    const handleSendOTP = async (e) => {
        e.preventDefault();
        clearError();
        if (!email) return setErrorMessage("Please enter your email address.");

        setIsSubmitting(true);
        try {
            await axios.post("http://localhost:5000/api/auth/forgot-password", { email });
            setStep(STEPS.OTP);
        } catch (err) {
            const msg = err.response?.data?.message || "Failed to send OTP. Please try again.";
            setErrorMessage(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    // ─── Step 2: Verify OTP ─────────────────────────────────────────────────────
    const handleVerifyOTP = async (e) => {
        e.preventDefault();
        clearError();
        if (!otp || otp.length !== 6) return setErrorMessage("Please enter the 6-digit OTP.");

        setIsSubmitting(true);
        try {
            await axios.post("http://localhost:5000/api/auth/verify-otp", { email, otp });
            setStep(STEPS.RESET);
        } catch (err) {
            const msg = err.response?.data?.message || "OTP verification failed.";
            setErrorMessage(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    // ─── Step 3: Reset Password ─────────────────────────────────────────────────
    const handleResetPassword = async (e) => {
        e.preventDefault();
        clearError();
        if (newPassword.length < 8)
            return setErrorMessage("Password must be at least 8 characters.");
        if (newPassword !== confirmPassword)
            return setErrorMessage("Passwords do not match.");

        setIsSubmitting(true);
        try {
            await axios.post("http://localhost:5000/api/auth/reset-password", {
                email,
                otp,
                newPassword,
            });
            setStep(STEPS.DONE);
        } catch (err) {
            const msg = err.response?.data?.message || "Failed to reset password.";
            setErrorMessage(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    // ─── Step metadata ──────────────────────────────────────────────────────────
    const stepMeta = {
        [STEPS.EMAIL]: {
            eyebrow: "Reset Password",
            title: "Forgot your password?",
            subtitle: "Enter your registered email and we'll send you a 6-digit OTP.",
        },
        [STEPS.OTP]: {
            eyebrow: "Reset Password",
            title: "Check your inbox",
            subtitle: `We've sent a 6-digit OTP to ${email}. It expires in 10 minutes.`,
        },
        [STEPS.RESET]: {
            eyebrow: "Reset Password",
            title: "Create a new password",
            subtitle: "Choose a strong password (minimum 8 characters).",
        },
        [STEPS.DONE]: {
            eyebrow: "Success",
            title: "Password reset! 🎉",
            subtitle: "Your password has been updated. You can now log in.",
        },
    };

    const meta = stepMeta[step];

    return (
        <main className="min-h-screen bg-[linear-gradient(120deg,rgba(3,7,18,0.92),rgba(12,29,46,0.84)),url('https://gmu.ac.in/assets/imgs/gmu_top.jpg')] bg-cover bg-center text-white">
            <Navbar />

            <div className="mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-4 py-24 sm:px-6 lg:px-8">
                <div className="w-full max-w-2xl">
                    <Link
                        to="/login"
                        className="mb-6 inline-flex items-center text-sm font-medium text-slate-300 hover:text-white transition"
                    >
                        &larr; Back to Login
                    </Link>

                    <AuthCard
                        eyebrow={meta.eyebrow}
                        title={meta.title}
                        subtitle={meta.subtitle}
                        footer={
                            step !== STEPS.DONE ? (
                                <div className="flex flex-col space-y-4">
                                    {step === STEPS.OTP && (
                                        <p className="text-sm text-slate-400">
                                            Didn&apos;t get the email?{" "}
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    clearError();
                                                    setStep(STEPS.EMAIL);
                                                    setOtp("");
                                                }}
                                                className="font-semibold text-amber-200 transition hover:text-white"
                                            >
                                                Resend OTP
                                            </button>
                                        </p>
                                    )}
                                    <p className="text-sm text-slate-400">
                                        Remember your password?{" "}
                                        <Link
                                            to="/login"
                                            className="font-semibold text-amber-200 transition hover:text-white"
                                        >
                                            Sign in
                                        </Link>
                                    </p>
                                </div>
                            ) : null
                        }
                    >
                        {/* ── Step 1: Email ──────────────────────────────── */}
                        {step === STEPS.EMAIL && (
                            <form className="space-y-6" onSubmit={handleSendOTP}>
                                <div className="space-y-5">
                                    <FormInput
                                        label="Registered Email Address"
                                        name="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Enter your email"
                                        required
                                    />
                                </div>
                                {errorMessage && <ErrorBox message={errorMessage} />}
                                <SubmitButton isSubmitting={isSubmitting} label="Send OTP" loadingLabel="Sending OTP..." />
                            </form>
                        )}

                        {/* ── Step 2: OTP ────────────────────────────────── */}
                        {step === STEPS.OTP && (
                            <form className="space-y-6" onSubmit={handleVerifyOTP}>
                                <div className="space-y-5">
                                    {/* OTP input — 6 digit code */}
                                    <label className="block">
                                        <span className="mb-2 block text-sm font-medium text-slate-200">
                                            6-Digit OTP
                                        </span>
                                        <input
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={6}
                                            value={otp}
                                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                            placeholder="• • • • • •"
                                            required
                                            className="w-full rounded-2xl border border-white/10 bg-slate-950/35 px-4 py-3 text-center text-2xl font-bold tracking-[0.5em] text-amber-300 outline-none transition placeholder:text-slate-600 focus:border-amber-300 focus:bg-white/10"
                                        />
                                    </label>
                                </div>
                                {errorMessage && <ErrorBox message={errorMessage} />}
                                <SubmitButton isSubmitting={isSubmitting} label="Verify OTP" loadingLabel="Verifying..." />
                            </form>
                        )}

                        {/* ── Step 3: New Password ───────────────────────── */}
                        {step === STEPS.RESET && (
                            <form className="space-y-6" onSubmit={handleResetPassword}>
                                <div className="space-y-5">
                                    <FormInput
                                        label="New Password"
                                        name="newPassword"
                                        type="password"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Min. 8 characters"
                                        required
                                    />
                                    <FormInput
                                        label="Confirm New Password"
                                        name="confirmPassword"
                                        type="password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Re-enter your new password"
                                        required
                                    />
                                </div>
                                {errorMessage && <ErrorBox message={errorMessage} />}
                                <SubmitButton isSubmitting={isSubmitting} label="Reset Password" loadingLabel="Resetting..." />
                            </form>
                        )}

                        {/* ── Step 4: Success ────────────────────────────── */}
                        {step === STEPS.DONE && (
                            <div className="space-y-6">
                                <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-100">
                                    <p className="font-semibold">Password updated successfully!</p>
                                    <p className="mt-1 text-emerald-200/80">
                                        You can now log in using your new password.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => navigate("/login")}
                                    className="w-full rounded-2xl bg-[#d8a341] px-5 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-950 transition hover:bg-[#e7b85a] hover:shadow-lg hover:shadow-[#e7b85a]/20"
                                >
                                    Go to Login
                                </button>
                            </div>
                        )}
                    </AuthCard>
                </div>
            </div>
        </main>
    );
}

// ─── Shared sub-components ─────────────────────────────────────────────────────

function ErrorBox({ message }) {
    return (
        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
            {message}
        </div>
    );
}

function SubmitButton({ isSubmitting, label, loadingLabel }) {
    return (
        <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-2xl bg-[#d8a341] px-5 py-3 text-sm font-semibold uppercase tracking-[0.18em] text-slate-950 transition hover:bg-[#e7b85a] hover:shadow-lg hover:shadow-[#e7b85a]/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
            {isSubmitting ? loadingLabel : label}
        </button>
    );
}
