import "./Login.css";
import { useState } from "react";
import { login, verifyLoginOtp, verifyRegisterOtp, resendOtp } from "../../services/authService";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../../context/ToastContext";

function Login() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    // OTP states
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [otpType, setOtpType] = useState(""); // "LOGIN" or "REGISTER"
    const [otp, setOtp] = useState("");
    const [otpLoading, setOtpLoading] = useState(false);
    const [otpError, setOtpError] = useState("");

    const completeLogin = (userData) => {
        localStorage.setItem("user", JSON.stringify(userData));
        if (userData.role === "CUSTOMER") {
            navigate("/customer");
        } else if (userData.role === "PROVIDER") {
            navigate("/provider");
        } else {
            navigate("/admin");
        }
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg("");

        try {
            const response = await login({ email, password });
            completeLogin(response.data);
        } catch (error) {
            console.error(error);
            const status = error.response?.status;
            const message = error.response?.data?.message;

            if (status === 401 && message === "OTP_SENT") {
                setOtpType("LOGIN");
                setShowOtpModal(true);
                showToast("Verification code sent to your email!", "success");
            } else if (status === 403 && message === "VERIFICATION_REQUIRED") {
                setOtpType("REGISTER");
                setShowOtpModal(true);
                showToast("Please verify your email to activate account.", "warning");
            } else {
                setErrorMsg(
                    error.response?.data?.message ||
                    "Invalid Email or Password. Please try again."
                );
            }
        } finally {
            setLoading(false);
        }
    };

    const handleVerifyOtp = async () => {
        setOtpLoading(true);
        setOtpError("");
        try {
            let response;
            if (otpType === "LOGIN") {
                response = await verifyLoginOtp(email, otp);
                showToast("Login Successful!", "success");
            } else {
                response = await verifyRegisterOtp(email, otp);
                showToast("Account activated successfully!", "success");
            }
            setShowOtpModal(false);
            completeLogin(response.data);
        } catch (error) {
            console.error(error);
            setOtpError(error.response?.data?.message || "Invalid or expired OTP. Please try again.");
        } finally {
            setOtpLoading(false);
        }
    };

    const handleResendOtp = async () => {
        try {
            await resendOtp(email);
            showToast("Verification code resent to your email!", "success");
            setOtp("");
            setOtpError("");
        } catch (error) {
            showToast("Failed to resend code. Please try again.", "error");
        }
    };

    return (
        <div className="login-page">
            <div className="login-card fade">
                <div className="login-header">
                    <h2>BidNest</h2>
                    <p>Post Your Need. Compare Quotes. Hire with Confidence.</p>
                </div>

                <form className="login-form" onSubmit={handleLogin}>
                    <h1>Welcome Back</h1>

                    {errorMsg && <div className="error-banner">{errorMsg}</div>}

                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? <span className="btn-spinner"></span> : "Login"}
                    </button>

                    <p className="auth-redirect">
                        Don't have an account? <Link to="/register">Register here</Link>
                    </p>
                </form>
            </div>

            {showOtpModal && (
                <div className="modal-overlay">
                    <div className="modal-content fade-in" style={{ maxWidth: "400px", padding: "2.5rem", borderRadius: "16px", background: "var(--background-card)", boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}>
                        <h2 style={{ textAlign: "center", marginBottom: "1rem", color: "var(--text-primary)" }}>
                            {otpType === "LOGIN" ? "Enter Login Code" : "Activate Account"}
                        </h2>
                        <p style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "2rem" }}>
                            We've sent a 6-digit verification code to <strong style={{ color: "var(--text-primary)" }}>{email}</strong>. Please enter it below.
                        </p>
                        
                        {otpError && (
                            <div style={{ background: "rgba(239, 68, 68, 0.1)", color: "#ef4444", padding: "0.75rem", borderRadius: "8px", fontSize: "0.85rem", textAlign: "center", marginBottom: "1rem" }}>
                                {otpError}
                            </div>
                        )}
                        
                        <input 
                            type="text" 
                            maxLength="6"
                            placeholder="0 0 0 0 0 0"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                            style={{ 
                                width: "100%", 
                                padding: "1rem", 
                                fontSize: "1.5rem", 
                                textAlign: "center", 
                                letterSpacing: "0.5rem", 
                                borderRadius: "8px", 
                                border: "1px solid var(--border-color)", 
                                background: "var(--background-main)", 
                                color: "var(--text-primary)",
                                marginBottom: "1.5rem" 
                            }}
                        />
                        
                        <button 
                            onClick={handleVerifyOtp}
                            disabled={otpLoading || otp.length !== 6}
                            className="btn-primary"
                            style={{ width: "100%", padding: "1rem", borderRadius: "8px", marginBottom: "1rem" }}
                        >
                            {otpLoading ? "Verifying..." : "Verify Code"}
                        </button>
                        
                        <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                            <span style={{ color: "var(--text-secondary)" }}>Didn't receive code?</span>
                            <button 
                                onClick={handleResendOtp}
                                style={{ background: "none", border: "none", color: "var(--primary-color)", fontWeight: "600", cursor: "pointer", padding: 0 }}
                            >
                                Resend OTP
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Login;