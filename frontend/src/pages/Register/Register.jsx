import "./Register.css";
import { useState } from "react";
import { register, verifyRegisterOtp, resendOtp } from "../../services/authService";
import { useNavigate, Link } from "react-router-dom";
import { useToast } from "../../context/ToastContext";

const CATEGORIES = [
    "AC Repair",
    "Electrician",
    "Plumber",
    "Painter",
    "Cleaning",
    "Carpenter",
    "Home Appliance Repair",
    "Salon"
];

function Register() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");
    const [showOtpModal, setShowOtpModal] = useState(false);
    const [otp, setOtp] = useState("");
    const [otpLoading, setOtpLoading] = useState(false);
    const [otpError, setOtpError] = useState("");
    const [user, setUser] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        location: "", // Added Location field
        role: "CUSTOMER",
        serviceCategory: "",
        experience: "",
        serviceArea: "",
        skills: "",
        startingPrice: "",
        about: "",
        verified: false,
        profileImage: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        
        // If updating location, keep serviceArea in sync for providers
        if (name === "location") {
            setUser(prev => ({
                ...prev,
                location: value,
                serviceArea: value
            }));
        } else {
            setUser(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleRoleChange = (role) => {
        setUser(prev => ({
            ...prev,
            role: role
        }));
    };

    const handleVerifyOtp = async () => {
        setOtpLoading(true);
        setOtpError("");
        try {
            await verifyRegisterOtp(user.email, otp);
            showToast("Email verified successfully! Please login.", "success");
            setShowOtpModal(false);
            navigate("/login");
        } catch (error) {
            console.error(error);
            setOtpError(error.response?.data?.message || "Invalid or expired OTP. Please try again.");
        } finally {
            setOtpLoading(false);
        }
    };

    const handleResendOtp = async () => {
        try {
            await resendOtp(user.email);
            showToast("Verification code resent to your email!", "success");
            setOtp("");
            setOtpError("");
        } catch (error) {
            showToast("Failed to resend code. Please try again.", "error");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg("");

        try {
            // Backend call
            await register(user);

            // Persist locally for display fallback
            if (user.role === "PROVIDER") {
                const stored = localStorage.getItem("mock_providers");
                const currentProvs = stored ? JSON.parse(stored) : [];
                const newProv = {
                    id: Date.now(),
                    ...user,
                    rating: 5.0,
                    completedJobs: 0,
                    verified: false
                };
                currentProvs.push(newProv);
                localStorage.setItem("mock_providers", JSON.stringify(currentProvs));
            }

            showToast("Registration successful! OTP sent to your email.", "success");
            setShowOtpModal(true);
        } catch (error) {
            console.error(error);
            setErrorMsg(error.response?.data?.message || "Registration Failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            <div className="register-card fade">
                <div className="register-header">
                    <h2>BidNest</h2>
                    <p>Create an account to get started</p>
                </div>

                {errorMsg && <div className="error-banner">{errorMsg}</div>}

                {/* Role Switcher */}
                <div className="role-switcher">
                    <button 
                        type="button"
                        className={user.role === "CUSTOMER" ? "active" : ""} 
                        onClick={() => handleRoleChange("CUSTOMER")}
                    >
                        Customer
                    </button>
                    <button 
                        type="button"
                        className={user.role === "PROVIDER" ? "active" : ""} 
                        onClick={() => handleRoleChange("PROVIDER")}
                    >
                        Service Provider
                    </button>
                </div>

                <form className="register-form" onSubmit={handleSubmit}>
                    <div className="form-grid">
                        <div className="form-group">
                            <label htmlFor="name">Full Name</label>
                            <input
                                id="name"
                                type="text"
                                placeholder="John Doe"
                                name="name"
                                value={user.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="email">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                placeholder="john@example.com"
                                name="email"
                                value={user.email}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="phone">Phone Number</label>
                            <input
                                id="phone"
                                type="text"
                                placeholder="9876543210"
                                name="phone"
                                value={user.phone}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="password">Password</label>
                            <input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                name="password"
                                value={user.password}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="form-group full-width">
                            <label htmlFor="location">Location / City</label>
                            <input
                                id="location"
                                type="text"
                                placeholder="e.g. Kakkanad, Kochi"
                                name="location"
                                value={user.location}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        {user.role === "PROVIDER" && (
                            <div className="provider-fields full-width">
                                <h3>Professional Details</h3>
                                
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label htmlFor="serviceCategory">Service Category</label>
                                        <select
                                            id="serviceCategory"
                                            name="serviceCategory"
                                            value={user.serviceCategory}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="">Select Category</option>
                                            {CATEGORIES.map(cat => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="experience">Years of Experience</label>
                                        <input
                                            id="experience"
                                            type="number"
                                            placeholder="e.g. 5"
                                            name="experience"
                                            value={user.experience}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="skills">Skills (Comma Separated)</label>
                                        <input
                                            id="skills"
                                            type="text"
                                            placeholder="e.g. Wiring, Repairs"
                                            name="skills"
                                            value={user.skills}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label htmlFor="startingPrice">Starting Price (₹)</label>
                                        <input
                                            id="startingPrice"
                                            type="number"
                                            placeholder="e.g. 299"
                                            name="startingPrice"
                                            value={user.startingPrice}
                                            onChange={handleChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group full-width">
                                        <label htmlFor="about">About Yourself</label>
                                        <textarea
                                            id="about"
                                            placeholder="Describe your expertise, work quality, and response time..."
                                            name="about"
                                            value={user.about}
                                            onChange={handleChange}
                                            rows={3}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    <button type="submit" className="register-btn" disabled={loading}>
                        {loading ? <span className="btn-spinner"></span> : "Register"}
                    </button>

                    <p className="auth-redirect">
                        Already have an account? <Link to="/login">Login here</Link>
                    </p>
                </form>
            </div>

            {showOtpModal && (
                <div className="modal-overlay">
                    <div className="modal-content fade-in" style={{ maxWidth: "400px", padding: "2.5rem", borderRadius: "16px", background: "var(--background-card)", boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}>
                        <h2 style={{ textAlign: "center", marginBottom: "1rem", color: "var(--text-primary)" }}>Verify Your Email</h2>
                        <p style={{ textAlign: "center", fontSize: "0.9rem", color: "var(--text-secondary)", marginBottom: "2rem" }}>
                            We've sent a 6-digit verification code to <strong style={{ color: "var(--text-primary)" }}>{user.email}</strong>. Please enter it below.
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

export default Register;