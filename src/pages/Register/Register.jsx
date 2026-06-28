import "./Register.css";
import { useState } from "react";
import { register } from "../../services/authService";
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

            showToast("Registration Successful! Please login.", "success");
            navigate("/login");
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
        </div>
    );
}

export default Register;