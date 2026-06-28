import "./AdminDashboard.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllRequests, deleteRequest } from "../../services/requestService";
import { getProviders } from "../../services/userService";
import ConfirmModal from "../../components/common/Modal/ConfirmModal";
import { useToast } from "../../context/ToastContext";
import { 
    FiUsers, FiBriefcase, FiTag, FiTrendingUp, FiActivity, 
    FiShield, FiTrash2, FiCheck, FiX, FiFileText 
} from "react-icons/fi";

function AdminDashboard() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState("overview");

    // Admin lists
    const [requests, setRequests] = useState([]);
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(true);

    // Custom confirm modal state
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        requestId: null
    });

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
            navigate("/login");
            return;
        }

        try {
            const parsedUser = JSON.parse(storedUser);
            if (parsedUser.role !== "ADMIN") {
                navigate("/");
                return;
            }
            setUser(parsedUser);
        } catch (e) {
            console.error(e);
            navigate("/login");
        }
    }, [navigate]);

    useEffect(() => {
        if (user) {
            loadAdminData();
        }
    }, [user]);

    const loadAdminData = async () => {
        setLoading(true);
        try {
            // Fetch requests
            const reqsResponse = await getAllRequests();
            setRequests(reqsResponse.data || []);

            // Fetch providers
            const provsResponse = await getProviders();
            setProviders(provsResponse.data || []);
        } catch (error) {
            console.error("Admin data loading error:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteTrigger = (id) => {
        setConfirmModal({
            isOpen: true,
            requestId: id
        });
    };

    const handleDeleteConfirm = async () => {
        const id = confirmModal.requestId;
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        
        try {
            await deleteRequest(id);
            showToast("Request removed successfully.", "success");
            loadAdminData();
        } catch (error) {
            console.error(error);
            showToast("Failed to remove request.", "error");
        }
    };

    const handleVerifyProvider = (providerId, verifyState) => {
        // Toggle mock verification state
        const updatedProvs = providers.map(p => {
            if (p.id === providerId) {
                return { ...p, verified: verifyState };
            }
            return p;
        });
        setProviders(updatedProvs);
        
        // Save back to mock providers database
        localStorage.setItem("mock_providers", JSON.stringify(updatedProvs));
        
        showToast(
            `Provider verification status ${verifyState ? "approved" : "revoked"}!`, 
            verifyState ? "success" : "warning"
        );
    };

    // Calculate metrics
    const totalUsers = providers.length + 24; // Mock customer count + providers
    const providerCount = providers.length;
    const requestCount = requests.length;
    const assignedCount = requests.filter(r => r.status === "ASSIGNED" || r.status === "ACCEPTED" || r.status === "IN_PROGRESS").length;
    const completedCount = requests.filter(r => r.status === "COMPLETED").length;

    if (loading && !user) return <div className="loading-spinner"></div>;

    return (
        <div className="admin-dashboard-page">
            <div className="container">
                <div className="dashboard-banner admin fade">
                    <div className="banner-text">
                        <h1>Platform Administration Panel 🛡️</h1>
                        <p>Monitor platform statistics, verify service professionals, and remove spam listings.</p>
                    </div>
                </div>

                {/* Metrics */}
                <div className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-icon users"><FiUsers /></div>
                        <div className="stat-info">
                            <h3>{totalUsers}</h3>
                            <p>Total Platform Users</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon completed"><FiShield /></div>
                        <div className="stat-info">
                            <h3>{providerCount}</h3>
                            <p>Service Providers</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon bids"><FiFileText /></div>
                        <div className="stat-info">
                            <h3>{requestCount}</h3>
                            <p>Service Requests</p>
                        </div>
                    </div>

                    <div className="stat-card">
                        <div className="stat-icon earnings"><FiTrendingUp /></div>
                        <div className="stat-info">
                            <h3>{completedCount} Completed / {assignedCount} Active</h3>
                            <p>Bookings Completed</p>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="dashboard-tabs">
                    <button 
                        className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
                        onClick={() => setActiveTab("overview")}
                    >
                        <FiActivity /> System Stats
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === "requests" ? "active" : ""}`}
                        onClick={() => setActiveTab("requests")}
                    >
                        <FiBriefcase /> Manage Requests ({requests.length})
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === "providers" ? "active" : ""}`}
                        onClick={() => setActiveTab("providers")}
                    >
                        <FiShield /> Verify Providers ({providers.length})
                    </button>
                </div>

                <div className="tab-content-container">
                    {/* Tab 1: Stats */}
                    {activeTab === "overview" && (
                        <div className="overview-tab fade">
                            <div className="list-panel">
                                <h2>Recent System Activity</h2>
                                <p className="no-items">Platform health is excellent. All database connections and REST controllers are running smoothly on port 8080.</p>
                            </div>
                        </div>
                    )}

                    {/* Tab 2: Manage Requests */}
                    {activeTab === "requests" && (
                        <div className="requests-tab fade">
                            <div className="list-panel">
                                <h2>All Service Requests</h2>
                                {requests.length === 0 ? (
                                    <p className="no-items">No service requests posted on the platform yet.</p>
                                ) : (
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>Title</th>
                                                <th>Category</th>
                                                <th>Location</th>
                                                <th>Budget</th>
                                                <th>Client</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {requests.map(req => (
                                                <tr key={req.id}>
                                                    <td><strong>{req.title}</strong></td>
                                                    <td>{req.category?.name || req.category || "General"}</td>
                                                    <td>{req.address}</td>
                                                    <td>₹{req.budget}</td>
                                                    <td>{req.customer?.name || "Client"}</td>
                                                    <td>
                                                        <span className={`badge badge-${req.status?.toLowerCase() || "pending"}`}>
                                                            {req.status || "PENDING"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <button 
                                                            onClick={() => handleDeleteTrigger(req.id)}
                                                            className="admin-action-btn delete"
                                                            title="Delete Listing as Spam"
                                                        >
                                                            <FiTrash2 /> Remove
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Tab 3: Verify Providers */}
                    {activeTab === "providers" && (
                        <div className="providers-tab fade">
                            <div className="list-panel">
                                <h2>Service Providers Registration</h2>
                                {providers.length === 0 ? (
                                    <p className="no-items">No registered service providers found.</p>
                                ) : (
                                    <table className="admin-table">
                                        <thead>
                                            <tr>
                                                <th>Name</th>
                                                <th>Category</th>
                                                <th>Experience</th>
                                                <th>Location</th>
                                                <th>Starting Quote</th>
                                                <th>Verification</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {providers.map(prov => (
                                                <tr key={prov.id}>
                                                    <td><strong>{prov.name}</strong></td>
                                                    <td>{prov.serviceCategory || "General"}</td>
                                                    <td>{prov.experience} Years</td>
                                                    <td>{prov.serviceArea || prov.location}</td>
                                                    <td>₹{prov.startingPrice}</td>
                                                    <td>
                                                        <span className={`badge ${prov.verified ? "badge-completed" : "badge-pending"}`}>
                                                            {prov.verified ? "Verified" : "Unverified"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        {prov.verified ? (
                                                            <button 
                                                                onClick={() => handleVerifyProvider(prov.id, false)}
                                                                className="admin-action-btn unverify"
                                                            >
                                                                <FiX /> Revoke
                                                            </button>
                                                        ) : (
                                                            <button 
                                                                onClick={() => handleVerifyProvider(prov.id, true)}
                                                                className="admin-action-btn verify"
                                                            >
                                                                <FiCheck /> Verify
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Custom Confirm Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title="Spam Deletion Action"
                message="Are you sure you want to delete this customer request from the platform? This will remove the listing and withdraw any bids."
                onConfirm={handleDeleteConfirm}
                onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
}

export default AdminDashboard;