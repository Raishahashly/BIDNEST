import "./ProviderDashboard.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAllRequests, updateRequest } from "../../services/requestService";
import { submitBid, getBidsByProvider, updateBidStatus } from "../../services/bidService";
import { updateUserProfile } from "../../services/userService";
import { useToast } from "../../context/ToastContext";
import ConfirmModal from "../../components/common/Modal/ConfirmModal";
import { 
    FiCheckCircle, FiClock, FiDollarSign, FiSearch, FiBriefcase, 
    FiUser, FiTrendingUp, FiActivity, FiMapPin, FiCalendar, 
    FiMessageSquare, FiSliders, FiFileText, FiPhone, FiBell, FiTrash2 
} from "react-icons/fi";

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

function ProviderDashboard() {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState("overview");

    // Data lists
    const [availableJobs, setAvailableJobs] = useState([]);
    const [providerBids, setProviderBids] = useState([]);
    const [myJobs, setMyJobs] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);

    // Bid submission modal state
    const [selectedJob, setSelectedJob] = useState(null);
    const [showBidModal, setShowBidModal] = useState(false);
    const [bidData, setBidData] = useState({
        amount: "",
        duration: "2 Hours",
        message: "",
        availability: "Immediate"
    });
    const [submittingBid, setSubmittingBid] = useState(false);

    // Profile form state
    const [profileData, setProfileData] = useState({
        name: "",
        email: "",
        phone: "",
        location: "",
        serviceCategory: "",
        experience: "",
        skills: "",
        startingPrice: "",
        about: ""
    });
    const [profileLoading, setProfileLoading] = useState(false);
    const [profileSuccess, setProfileSuccess] = useState(false);

    // Job Search/Filters
    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");

    // Custom Confirm Modal state
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        jobId: null,
        newStatus: null,
        title: "",
        message: ""
    });

    useEffect(() => {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
            navigate("/login");
            return;
        }

        try {
            const parsedUser = JSON.parse(storedUser);
            if (parsedUser.role !== "PROVIDER") {
                navigate("/");
                return;
            }
            setUser(parsedUser);
            setProfileData({
                name: parsedUser.name || "",
                email: parsedUser.email || "",
                phone: parsedUser.phone || "",
                location: parsedUser.location || parsedUser.serviceArea || "",
                serviceCategory: parsedUser.serviceCategory || "",
                experience: parsedUser.experience || "",
                skills: parsedUser.skills || "",
                startingPrice: parsedUser.startingPrice || "",
                about: parsedUser.about || ""
            });
        } catch (e) {
            console.error(e);
            navigate("/login");
        }
    }, [navigate]);

    useEffect(() => {
        if (user) {
            loadDashboardData();
        }
    }, [user]);

    const loadDashboardData = async () => {
        setLoading(true);
        try {
            // 1. Fetch available requests (PENDING status requests)
            const reqsResponse = await getAllRequests();
            const allReqs = reqsResponse.data || [];
            
            const pends = allReqs.filter(r => r.status === "PENDING" || !r.status);
            setAvailableJobs(pends);

            // 2. Fetch provider's submitted bids
            const bidsResponse = await getBidsByProvider(user.id);
            const bids = bidsResponse.data || [];
            setProviderBids(bids);

            // 3. Find provider's assigned/accepted/completed jobs
            const activeJobs = allReqs.filter(req => {
                const isAssigned = Number(req.bookedProvider?.id) === Number(user.id);
                const hasAcceptedBid = bids.some(b => Number(b.request?.id || b.requestId) === Number(req.id) && b.status === "ACCEPTED");
                return (isAssigned || hasAcceptedBid) && req.status !== "PENDING";
            });
            setMyJobs(activeJobs);

            // 4. Fetch notifications
            const storedNotifs = JSON.parse(localStorage.getItem("mock_notifications") || "[]");
            const providerNotifs = storedNotifs.filter(n => Number(n.providerId) === Number(user.id));
            setNotifications(providerNotifs.reverse()); // Newest first
        } catch (error) {
            console.error("Error fetching provider dashboard data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleBidChange = (e) => {
        const { name, value } = e.target;
        setBidData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleOpenBidModal = (job) => {
        setSelectedJob(job);
        setBidData({
            amount: job.budget ? String(job.budget) : "",
            duration: "2 Hours",
            message: "",
            availability: "Immediate"
        });
        setShowBidModal(true);
    };

    // Open confirm modal for status update
    const triggerConfirmStatus = (jobId, newStatus, title, message) => {
        setConfirmModal({
            isOpen: true,
            jobId,
            newStatus,
            title,
            message
        });
    };

    const handleUpdateJobStatusConfirm = async () => {
        const { jobId, newStatus } = confirmModal;
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        
        try {
            const jobToUpdate = myJobs.find(j => j.id === jobId);
            if (!jobToUpdate) return;

            const updatedJob = {
                ...jobToUpdate,
                status: newStatus
            };
            await updateRequest(jobId, updatedJob);

            // Also keep bid in sync if completed
            if (newStatus === "COMPLETED") {
                const matchBid = providerBids.find(b => Number(b.request?.id || b.requestId) === Number(jobId) && b.status === "ACCEPTED");
                if (matchBid) {
                    await updateBidStatus(matchBid.id, "COMPLETED");
                }
            }

            showToast(`Job status updated to ${newStatus.replace("_", " ")}!`, "success");
            loadDashboardData();
        } catch (error) {
            console.error("Error updating status:", error);
            showToast("Failed to update job status.", "error");
        }
    };

    // Clear notifications
    const handleClearNotifications = () => {
        const storedNotifs = JSON.parse(localStorage.getItem("mock_notifications") || "[]");
        const remainingNotifs = storedNotifs.filter(n => Number(n.providerId) !== Number(user.id));
        localStorage.setItem("mock_notifications", JSON.stringify(remainingNotifs));
        setNotifications([]);
        showToast("Notifications cleared.", "success");
    };

    // Submit Bid
    const handleBidSubmit = async (e) => {
        e.preventDefault();
        setSubmittingBid(true);

        try {
            const newBid = {
                amount: Number(bidData.amount),
                message: bidData.message,
                availability: bidData.availability,
                duration: bidData.duration,
                provider: { id: user.id, name: user.name, rating: user.rating, experience: user.experience, phone: user.phone },
                request: { id: selectedJob.id, title: selectedJob.title },
                status: "PENDING"
            };

            await submitBid(newBid);
            
            // Add a mock notification for the customer owning this request
            const notifs = JSON.parse(localStorage.getItem("mock_notifications") || "[]");
            notifs.push({
                id: Date.now(),
                customerId: selectedJob.customer?.id || selectedJob.customer_id,
                message: `Provider ${user.name} submitted a bid of ₹${bidData.amount} for your request "${selectedJob.title}".`,
                createdAt: new Date().toLocaleString(),
                read: false
            });
            localStorage.setItem("mock_notifications", JSON.stringify(notifs));

            showToast("Bid submitted successfully!", "success");
            setShowBidModal(false);
            loadDashboardData();
        } catch (error) {
            console.error(error);
            showToast("Failed to submit bid.", "error");
        } finally {
            setSubmittingBid(false);
        }
    };

    // Profile Settings Submit
    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileLoading(true);
        setProfileSuccess(false);

        try {
            const updatedDetails = {
                ...profileData,
                startingPrice: Number(profileData.startingPrice),
                experience: Number(profileData.experience)
            };
            const response = await updateUserProfile(user.id, updatedDetails);
            
            const updatedUser = { ...user, ...response.data };
            localStorage.setItem("user", JSON.stringify(updatedUser));
            setUser(updatedUser);
            setProfileSuccess(true);
            showToast("Profile details updated successfully!", "success");
            setTimeout(() => setProfileSuccess(false), 3000);
        } catch (error) {
            console.error(error);
            showToast("Failed to update profile details.", "error");
        } finally {
            setProfileLoading(false);
        }
    };

    // Calculate Statistics
    const totalEarnings = myJobs
        .filter(j => j.status === "COMPLETED")
        .reduce((sum, j) => sum + Number(j.finalBudget || j.budget), 0);

    const pendingPayments = myJobs
        .filter(j => ["ASSIGNED", "ACCEPTED", "IN_PROGRESS"].includes(j.status))
        .reduce((sum, j) => sum + Number(j.finalBudget || j.budget), 0);

    const completedCount = myJobs.filter(j => j.status === "COMPLETED").length;
    const acceptedCount = myJobs.filter(j => ["ASSIGNED", "ACCEPTED", "IN_PROGRESS"].includes(j.status)).length;
    const bidSubmittedCount = providerBids.length;

    // Filter available jobs
    const filteredJobs = availableJobs.filter(job => {
        const matchesSearch = 
            job.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
            job.description?.toLowerCase().includes(searchQuery.toLowerCase());
        
        const jobCategory = job.category?.name || job.category;
        const matchesCategory = !categoryFilter || jobCategory === categoryFilter;

        const alreadyBid = providerBids.some(b => Number(b.request?.id || b.requestId) === Number(job.id));

        return matchesSearch && matchesCategory && !alreadyBid;
    });

    if (loading && !user) return <div className="loading-spinner"></div>;

    return (
        <div className="provider-dashboard-page">
            <div className="container">
                {/* Banner Welcome */}
                {user && (
                    <div className="dashboard-banner fade">
                        <div className="banner-text">
                            <h1>Welcome back, {user.name} 🛠️</h1>
                            <p>{user.serviceCategory} Expert • {user.experience} Years Experience • {user.location}</p>
                        </div>
                    </div>
                )}

                {/* Tab Navigation */}
                <div className="dashboard-tabs">
                    <button 
                        className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
                        onClick={() => setActiveTab("overview")}
                    >
                        <FiActivity /> Overview & Stats
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === "available" ? "active" : ""}`}
                        onClick={() => setActiveTab("available")}
                    >
                        <FiSliders /> Available Requests ({filteredJobs.length})
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === "myjobs" ? "active" : ""}`}
                        onClick={() => setActiveTab("myjobs")}
                    >
                        <FiBriefcase /> My Active Jobs ({acceptedCount})
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === "earnings" ? "active" : ""}`}
                        onClick={() => setActiveTab("earnings")}
                    >
                        <FiTrendingUp /> Earnings
                    </button>
                    <button 
                        className={`tab-btn ${activeTab === "profile" ? "active" : ""}`}
                        onClick={() => setActiveTab("profile")}
                    >
                        <FiUser /> Profile Settings
                    </button>
                </div>

                {/* Tab contents */}
                <div className="tab-content-container">
                    {/* Tab 1: Overview */}
                    {activeTab === "overview" && (
                        <div className="overview-tab fade">
                            <div className="stats-grid">
                                <div className="stat-card">
                                    <div className="stat-icon earnings"><FiDollarSign /></div>
                                    <div className="stat-info">
                                        <h3>₹{totalEarnings}</h3>
                                        <p>Total Earnings</p>
                                    </div>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-icon pending"><FiClock /></div>
                                    <div className="stat-info">
                                        <h3>₹{pendingPayments}</h3>
                                        <p>Pending Payments</p>
                                    </div>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-icon completed"><FiCheckCircle /></div>
                                    <div className="stat-info">
                                        <h3>{completedCount}</h3>
                                        <p>Completed Jobs</p>
                                    </div>
                                </div>

                                <div className="stat-card">
                                    <div className="stat-icon bids"><FiBriefcase /></div>
                                    <div className="stat-info">
                                        <h3>{bidSubmittedCount}</h3>
                                        <p>Bids Submitted</p>
                                    </div>
                                </div>
                            </div>

                            {/* Double list panel: Left tasks, Right notifications */}
                            <div className="overview-two-columns">
                                <div className="list-panel">
                                    <h2>Today's Scheduled Tasks</h2>
                                    {myJobs.filter(j => ["ASSIGNED", "ACCEPTED", "IN_PROGRESS"].includes(j.status)).length === 0 ? (
                                        <p className="no-items">No jobs scheduled for today. Check out "Available Requests" to secure bookings.</p>
                                    ) : (
                                        <div className="active-jobs-list">
                                            {myJobs.filter(j => ["ASSIGNED", "ACCEPTED", "IN_PROGRESS"].includes(j.status)).slice(0, 3).map(job => (
                                                <div key={job.id} className="active-job-item-card">
                                                    <div>
                                                        <h4>{job.title}</h4>
                                                        <p className="location">📍 {job.address}</p>
                                                        <p className="time">📅 {job.preferredDate} • {job.preferredTime}</p>
                                                    </div>
                                                    <div className="action-right">
                                                        <span className="price">₹{job.finalBudget || job.budget}</span>
                                                        <button onClick={() => setActiveTab("myjobs")} className="details-link-btn">Manage</button>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Notifications Panel */}
                                <div className="list-panel">
                                    <div className="panel-header-btn">
                                        <h2>Recent Notifications</h2>
                                        {notifications.length > 0 && (
                                            <button onClick={handleClearNotifications} className="clear-all-notif-btn">
                                                <FiTrash2 /> Clear All
                                            </button>
                                        )}
                                    </div>
                                    {notifications.length === 0 ? (
                                        <div className="no-notifications">
                                            <FiBell className="bell-muted" />
                                            <p>No new notifications. You will receive notifications when customers invite you to bid or book your quote.</p>
                                        </div>
                                    ) : (
                                        <div className="notifications-list-wrapper">
                                            {notifications.map(notif => (
                                                <div key={notif.id} className="notification-item-card fade">
                                                    <FiBell className="bell-active" />
                                                    <div className="notif-content">
                                                        <p>{notif.message}</p>
                                                        <small>{notif.createdAt}</small>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tab 2: Available Requests */}
                    {activeTab === "available" && (
                        <div className="available-tab fade">
                            <div className="filter-bar">
                                <div className="search-box">
                                    <FiSearch />
                                    <input
                                        type="text"
                                        placeholder="Search job requests..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                    />
                                </div>
                                <div className="filter-select">
                                    <select
                                        value={categoryFilter}
                                        onChange={(e) => setCategoryFilter(e.target.value)}
                                    >
                                        <option value="">All Categories</option>
                                        {CATEGORIES.map(cat => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {filteredJobs.length === 0 ? (
                                <div className="empty-state">
                                    <FiBriefcase />
                                    <h3>No Available Service Requests</h3>
                                    <p>There are no new service requests matching your criteria at the moment. Check back later.</p>
                                </div>
                            ) : (
                                <div className="job-grid">
                                    {filteredJobs.map(job => (
                                        <div key={job.id} className="job-card fade">
                                            <div className="job-card-header">
                                                <span className="category-badge">{job.category?.name || job.category}</span>
                                                <span className="price-label">Budget: ₹{job.budget}</span>
                                            </div>
                                            <h3>{job.title}</h3>
                                            <p className="desc"><FiFileText /> {job.description}</p>
                                            <div className="job-meta-grid">
                                                <span>📍 {job.address}</span>
                                                <span>📅 Date: {job.preferredDate}</span>
                                                <span>⏰ Time: {job.preferredTime || "Anytime"}</span>
                                            </div>
                                            <button onClick={() => handleOpenBidModal(job)} className="submit-bid-btn">
                                                Submit Bid
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 3: My Jobs */}
                    {activeTab === "myjobs" && (
                        <div className="myjobs-tab fade">
                            {myJobs.filter(j => j.status !== "COMPLETED").length === 0 ? (
                                <div className="empty-state">
                                    <FiCheckCircle />
                                    <h3>No Active Jobs</h3>
                                    <p>You don't have any accepted or in-progress jobs. Bid on customer requests to start earning!</p>
                                    <button onClick={() => setActiveTab("available")} className="empty-state-btn">Browse Requests</button>
                                </div>
                            ) : (
                                <div className="jobs-list">
                                    {myJobs.filter(j => j.status !== "COMPLETED").map(job => {
                                        const status = job.status?.toUpperCase();
                                        return (
                                            <div key={job.id} className="assigned-job-card fade">
                                                <div className="job-top">
                                                    <div>
                                                        <span className={`badge badge-${status.toLowerCase()}`}>
                                                            {status === "ASSIGNED" ? "Awaiting Accept" : status.replace("_", " ")}
                                                        </span>
                                                        <h3>{job.title}</h3>
                                                        <p className="category">{job.category?.name || job.category}</p>
                                                    </div>
                                                    <div className="job-budget-right">
                                                        <small>Final Budget</small>
                                                        <span>₹{job.finalBudget || job.budget}</span>
                                                    </div>
                                                </div>

                                                <div className="job-middle-details">
                                                    <div className="middle-item">
                                                        <FiUser />
                                                        <div>
                                                            <small>Customer Name</small>
                                                            <span>{job.customer?.name || "Client"}</span>
                                                        </div>
                                                    </div>
                                                    <div className="middle-item">
                                                        <FiPhone />
                                                        <div>
                                                            <small>Contact Phone</small>
                                                            <span>{job.customer?.phone || "+91 99887 76655"}</span>
                                                        </div>
                                                    </div>
                                                    <div className="middle-item">
                                                        <FiMapPin />
                                                        <div>
                                                            <small>Service Location</small>
                                                            <span>{job.address}</span>
                                                        </div>
                                                    </div>
                                                    <div className="middle-item">
                                                        <FiCalendar />
                                                        <div>
                                                            <small>Date & Time</small>
                                                            <span>{job.preferredDate} • {job.preferredTime}</span>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="job-bottom-actions">
                                                    {status === "ASSIGNED" && (
                                                        <button 
                                                            onClick={() => triggerConfirmStatus(
                                                                job.id, 
                                                                "ACCEPTED", 
                                                                "Accept Service Request",
                                                                `Are you sure you want to accept the service request "${job.title}"? This will confirm the booking to the client.`
                                                            )}
                                                            className="job-action-btn accept"
                                                        >
                                                            Accept Job
                                                        </button>
                                                    )}
                                                    {(status === "ACCEPTED" || status === "ASSIGNED") && (
                                                        <button 
                                                            onClick={() => triggerConfirmStatus(
                                                                job.id, 
                                                                "IN_PROGRESS", 
                                                                "Start Job Execution",
                                                                `Are you starting work on "${job.title}" now? This will mark the booking status as In Progress.`
                                                            )}
                                                            className="job-action-btn progress"
                                                        >
                                                            Mark In Progress
                                                        </button>
                                                    )}
                                                    {status === "IN_PROGRESS" && (
                                                        <button 
                                                            onClick={() => triggerConfirmStatus(
                                                                job.id, 
                                                                "COMPLETED", 
                                                                "Mark Job Completed",
                                                                `Have you successfully completed the service for "${job.title}"? This will generate the invoice and release payment.`
                                                            )}
                                                            className="job-action-btn complete"
                                                        >
                                                            Mark Completed
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab 4: Earnings */}
                    {activeTab === "earnings" && (
                        <div className="earnings-tab fade">
                            <div className="earnings-summary-panel">
                                <div className="summary-col">
                                    <small>Total Earnings</small>
                                    <h2>₹{totalEarnings}</h2>
                                </div>
                                <div className="summary-col">
                                    <small>Pending Payments</small>
                                    <h2>₹{pendingPayments}</h2>
                                </div>
                                <div className="summary-col">
                                    <small>Completed Jobs</small>
                                    <h2>{completedCount}</h2>
                                </div>
                            </div>

                            <div className="list-panel">
                                <h2>Recent Payment Transactions</h2>
                                {myJobs.filter(j => j.status === "COMPLETED").length === 0 ? (
                                    <p className="no-items">No completed jobs yet. Completed jobs will list invoices and receipts here.</p>
                                ) : (
                                    <table className="transactions-table">
                                        <thead>
                                            <tr>
                                                <th>Job Description</th>
                                                <th>Completion Date</th>
                                                <th>Client</th>
                                                <th>Status</th>
                                                <th>Payment Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {myJobs.filter(j => j.status === "COMPLETED").map(job => (
                                                <tr key={job.id}>
                                                    <td><strong>{job.title}</strong></td>
                                                    <td>{job.preferredDate}</td>
                                                    <td>{job.customer?.name || "Customer"}</td>
                                                    <td><span className="badge badge-completed">Paid</span></td>
                                                    <td className="price-column">₹{job.finalBudget || job.budget}</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Tab 5: Profile Settings */}
                    {activeTab === "profile" && (
                        <div className="profile-settings-card fade">
                            <h2>Edit Professional Profile</h2>
                            <p className="card-sub">Manage your public information, price offerings, and service coordinates.</p>

                            {profileSuccess && (
                                <div className="success-banner">
                                    Professional profile updated successfully!
                                </div>
                            )}

                            <form onSubmit={handleProfileSubmit}>
                                <div className="profile-grid">
                                    <div className="form-group-req">
                                        <label htmlFor="prof-name">Full Name</label>
                                        <input
                                            id="prof-name"
                                            type="text"
                                            name="name"
                                            value={profileData.name}
                                            onChange={handleProfileChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group-req">
                                        <label htmlFor="prof-email">Email Address</label>
                                        <input
                                            id="prof-email"
                                            type="email"
                                            name="email"
                                            value={profileData.email}
                                            onChange={handleProfileChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group-req">
                                        <label htmlFor="prof-phone">Phone Number</label>
                                        <input
                                            id="prof-phone"
                                            type="text"
                                            name="phone"
                                            value={profileData.phone}
                                            onChange={handleProfileChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group-req">
                                        <label htmlFor="prof-location">Service Location / Area</label>
                                        <input
                                            id="prof-location"
                                            type="text"
                                            name="location"
                                            value={profileData.location}
                                            onChange={handleProfileChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group-req">
                                        <label htmlFor="prof-category">Service Category</label>
                                        <select
                                            id="prof-category"
                                            name="serviceCategory"
                                            value={profileData.serviceCategory}
                                            onChange={handleProfileChange}
                                            required
                                        >
                                            <option value="">Select Category</option>
                                            {CATEGORIES.map(cat => (
                                                <option key={cat} value={cat}>{cat}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="form-group-req">
                                        <label htmlFor="prof-exp">Years of Experience</label>
                                        <input
                                            id="prof-exp"
                                            type="number"
                                            name="experience"
                                            value={profileData.experience}
                                            onChange={handleProfileChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group-req">
                                        <label htmlFor="prof-skills">Skills (Comma Separated)</label>
                                        <input
                                            id="prof-skills"
                                            type="text"
                                            name="skills"
                                            value={profileData.skills}
                                            onChange={handleProfileChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group-req">
                                        <label htmlFor="prof-price">Starting Price (₹)</label>
                                        <input
                                            id="prof-price"
                                            type="number"
                                            name="startingPrice"
                                            value={profileData.startingPrice}
                                            onChange={handleProfileChange}
                                            required
                                        />
                                    </div>

                                    <div className="form-group-req full-width">
                                        <label htmlFor="prof-about">About Details</label>
                                        <textarea
                                            id="prof-about"
                                            name="about"
                                            value={profileData.about}
                                            onChange={handleProfileChange}
                                            rows={3}
                                        />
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

            {/* Submit Bid Modal Popup */}
            {showBidModal && selectedJob && (
                <div className="modal-overlay fade" onClick={() => setShowBidModal(false)}>
                    <div className="bid-modal" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Submit Quotation</h2>
                            <p>For "{selectedJob.title}"</p>
                        </div>
                        <form onSubmit={handleBidSubmit}>
                            <div className="form-group-req">
                                <label htmlFor="bid-amount">Bid Amount (₹)</label>
                                <input
                                    id="bid-amount"
                                    type="number"
                                    name="amount"
                                    placeholder="Enter quote price"
                                    value={bidData.amount}
                                    onChange={handleBidChange}
                                    required
                                />
                            </div>

                            <div className="form-group-req">
                                <label htmlFor="bid-duration">Estimated Arrival Time</label>
                                <select
                                    id="bid-duration"
                                    name="duration"
                                    value={bidData.duration}
                                    onChange={handleBidChange}
                                    required
                                >
                                    <option value="1 Hour">1 Hour</option>
                                    <option value="2 Hours">2 Hours</option>
                                    <option value="3 Hours">3 Hours</option>
                                    <option value="5 Hours">5 Hours</option>
                                    <option value="1 Day">1 Day</option>
                                </select>
                            </div>

                            <div className="form-group-req">
                                <label htmlFor="bid-availability">Availability Date / Slot</label>
                                <input
                                    id="bid-availability"
                                    type="text"
                                    name="availability"
                                    placeholder="e.g. Immediate, Tomorrow Morning"
                                    value={bidData.availability}
                                    onChange={handleBidChange}
                                    required
                                />
                            </div>

                            <div className="form-group-req">
                                <label htmlFor="bid-message">Message to Customer</label>
                                <textarea
                                    id="bid-message"
                                    name="message"
                                    placeholder="Tell the customer why they should hire you, materials you'll supply, warranties, etc."
                                    value={bidData.message}
                                    onChange={handleBidChange}
                                    rows={3}
                                    required
                                />
                            </div>

                            <div className="modal-actions">
                                <button type="button" onClick={() => setShowBidModal(false)} className="modal-cancel-btn">
                                    Cancel
                                </button>
                                <button type="submit" disabled={submittingBid} className="modal-submit-btn">
                                    {submittingBid ? <span className="btn-spinner"></span> : "Submit Quotation"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Custom Confirm Modal for job updates */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.title}
                message={confirmModal.message}
                confirmText="Confirm Status Update"
                onConfirm={handleUpdateJobStatusConfirm}
                onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
}

export default ProviderDashboard;