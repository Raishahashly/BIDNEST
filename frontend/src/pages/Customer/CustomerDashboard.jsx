import "./CustomerDashboard.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MyRequests from "../../components/customer/MyRequests";
import RequestForm from "../../components/customer/RequestForm";
import { updateUserProfile } from "../../services/userService";
import { useToast } from "../../context/ToastContext";
import { FiBriefcase, FiPlusCircle, FiUser, FiMapPin, FiPhone, FiMail } from "react-icons/fi";

function CustomerDashboard() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState("bookings");

    // Profile form states
    const [profileData, setProfileData] = useState({
        name: "",
        email: "",
        phone: "",
        location: ""
    });
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileSuccess, setProfileSuccess] = useState(false);

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
            navigate("/login");
            return;
        }
        
        try {
            const parsedUser = JSON.parse(storedUser);
            setUser(parsedUser);
            setProfileData({
                name: parsedUser.name || "",
                email: parsedUser.email || "",
                phone: parsedUser.phone || "",
                location: parsedUser.location || parsedUser.serviceArea || ""
            });
        } catch (e) {
            console.error(e);
            navigate("/login");
        }
    }, [navigate]);

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileLoading(true);
        setProfileSuccess(false);

        try {
            // Update profile via API (or localStorage fallback)
            const response = await updateUserProfile(user.id, profileData);
            
            // Keep local state in sync
            const updatedUser = { ...user, ...response.data };
            localStorage.setItem("user", JSON.stringify(updatedUser));
            setUser(updatedUser);
            setProfileSuccess(true);
            
            setTimeout(() => {
                setProfileSuccess(false);
            }, 3000);
        } catch (error) {
            console.error(error);
            showToast("Failed to update profile details.", "error");
        } finally {
            setProfileLoading(false);
        }
    };

    if (!user) return <div className="loading-spinner"></div>;

    return (
        <div className="customer-dashboard-page">
            <div className="container">
                {/* Header Welcome */}
                <div className="dashboard-banner fade">
                    <div className="banner-text">
                        <h1>Welcome Back, {user.name} 👋</h1>
                        <p>Track your bookings, post service requests, and choose the best home care quotes.</p>
                    </div>
                </div>

                {/* Tab Navigation */}
                <div className="dashboard-tabs">
                    <button 
                        className={`tab-btn ${activeTab === "bookings" ? "active" : ""}`}
                        onClick={() => setActiveTab("bookings")}
                    >
                        <FiBriefcase /> My Bookings
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === "post" ? "active" : ""}`}
                        onClick={() => setActiveTab("post")}
                    >
                        <FiPlusCircle /> Post Request
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
                        onClick={() => setActiveTab("profile")}
                    >
                        <FiUser /> Profile Settings
                    </button>
                </div>

                {/* Tab Contents */}
                <div className="tab-content-container">
                    {activeTab === "bookings" && (
                        <MyRequests onPostNewRequest={() => setActiveTab("post")} />
                    )}

                    {activeTab === "post" && (
                        <RequestForm onSuccess={() => setActiveTab("bookings")} />
                    )}

                    {activeTab === "profile" && (
                        <div className="profile-settings-card fade">
                            <h2>Edit Personal Profile</h2>
                            <p className="card-sub">Keep your contact and location details updated so providers can find you.</p>

                            {profileSuccess && (
                                <div className="success-banner">
                                    Profile updated successfully!
                                </div>
                            )}

                            <form onSubmit={handleProfileSubmit}>
                                <div className="profile-grid">
                                    <div className="form-group-req">
                                        <label htmlFor="prof-name">Full Name</label>
                                        <div className="input-with-icon">
                                            <FiUser />
                                            <input
                                                id="prof-name"
                                                type="text"
                                                name="name"
                                                value={profileData.name}
                                                onChange={handleProfileChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group-req">
                                        <label htmlFor="prof-email">Email Address</label>
                                        <div className="input-with-icon">
                                            <FiMail />
                                            <input
                                                id="prof-email"
                                                type="email"
                                                name="email"
                                                value={profileData.email}
                                                onChange={handleProfileChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group-req">
                                        <label htmlFor="prof-phone">Phone Number</label>
                                        <div className="input-with-icon">
                                            <FiPhone />
                                            <input
                                                id="prof-phone"
                                                type="text"
                                                name="phone"
                                                value={profileData.phone}
                                                onChange={handleProfileChange}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group-req">
                                        <label htmlFor="prof-location">Location / City</label>
                                        <div className="input-with-icon">
                                            <FiMapPin />
                                            <input
                                                id="prof-location"
                                                type="text"
                                                name="location"
                                                value={profileData.location}
                                                onChange={handleProfileChange}
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <button type="submit" disabled={profileLoading} className="save-profile-btn">
                                    {profileLoading ? <span className="btn-spinner"></span> : "Save Changes"}
                                </button>
                            </form>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default CustomerDashboard;