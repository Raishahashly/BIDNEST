import "./MyRequests.css";
import { useEffect, useState } from "react";
import { getAllRequests, deleteRequest } from "../../services/requestService";
import RequestCard from "./RequestCard";
import ConfirmModal from "../common/Modal/ConfirmModal";
import { useToast } from "../../context/ToastContext";
import { FiSearch, FiSliders, FiPlus, FiAlertCircle } from "react-icons/fi";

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

function MyRequests({ onPostNewRequest }) {
    const user = JSON.parse(localStorage.getItem("user"));
    const { showToast } = useToast();
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter states
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("");
    const [maxBudget, setMaxBudget] = useState("");
    const [sortBy, setSortBy] = useState("newest"); // "newest", "budgetHigh", "budgetLow"

    // Custom confirm modal state
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        requestId: null
    });

    useEffect(() => {
        loadRequests();
    }, []);

    const loadRequests = async () => {
        setLoading(true);
        try {
            const response = await getAllRequests();
            // Filter requests belonging to this customer
            const myReqs = response.data.filter(
                req => Number(req.customer?.id || req.customer_id) === Number(user.id)
            );
            setRequests(myReqs);
        } catch (error) {
            console.error(error);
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
            showToast("Service request deleted successfully.", "success");
            loadRequests();
        } catch (error) {
            console.error(error);
            showToast("Failed to delete request.", "error");
        }
    };

    // Filter and sort logic
    const filteredRequests = requests
        .filter(req => {
            const matchesSearch = 
                req.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                req.description?.toLowerCase().includes(searchQuery.toLowerCase());
            
            const reqCategory = req.category?.name || req.category;
            const matchesCategory = !selectedCategory || reqCategory === selectedCategory;
            const matchesBudget = !maxBudget || Number(req.budget) <= Number(maxBudget);

            return matchesSearch && matchesCategory && matchesBudget;
        })
        .sort((a, b) => {
            if (sortBy === "newest") {
                return new Date(b.createdAt || b.preferredDate || 0) - new Date(a.createdAt || a.preferredDate || 0);
            }
            if (sortBy === "budgetHigh") {
                return Number(b.budget) - Number(a.budget);
            }
            if (sortBy === "budgetLow") {
                return Number(a.budget) - Number(b.budget);
            }
            return 0;
        });

    return (
        <div className="my-requests-section fade">
            {/* Filter Bar */}
            <div className="filter-bar">
                <div className="search-box">
                    <FiSearch />
                    <input
                        type="text"
                        placeholder="Search service requests..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="filters-group">
                    <div className="filter-select">
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                        >
                            <option value="">All Categories</option>
                            {CATEGORIES.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-select">
                        <select
                            value={maxBudget}
                            onChange={(e) => setMaxBudget(e.target.value)}
                        >
                            <option value="">Any Budget</option>
                            <option value="1000">Under ₹1,000</option>
                            <option value="5000">Under ₹5,000</option>
                            <option value="10000">Under ₹10,000</option>
                            <option value="25000">Under ₹25,000</option>
                            <option value="50000">Under ₹5,0000</option>
                        </select>
                    </div>

                    <div className="filter-select">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="newest">Newest First</option>
                            <option value="budgetHigh">Budget: High to Low</option>
                            <option value="budgetLow">Budget: Low to High</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Content Area */}
            {loading ? (
                <div className="loading-spinner"></div>
            ) : filteredRequests.length === 0 ? (
                <div className="empty-state">
                    <FiAlertCircle />
                    <h3>No Service Requests Found</h3>
                    <p>
                        {requests.length === 0
                            ? "You haven't posted any service requests yet."
                            : "No requests match your selected filters."}
                    </p>
                    {requests.length === 0 ? (
                        <button onClick={onPostNewRequest} className="empty-state-btn">
                            <FiPlus /> Post First Request
                        </button>
                    ) : (
                        <button 
                            onClick={() => {
                                setSearchQuery("");
                                setSelectedCategory("");
                                setMaxBudget("");
                            }}
                            className="empty-state-btn reset"
                        >
                            Reset Filters
                        </button>
                    )}
                </div>
            ) : (
                <div className="request-grid">
                    {filteredRequests.map(request => (
                        <RequestCard
                            key={request.id}
                            request={request}
                            onDelete={handleDeleteTrigger}
                        />
                    ))}
                </div>
            )}

            {/* Custom Confirm Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title="Delete Service Request"
                message="Are you sure you want to delete this service request? This action cannot be undone and will withdraw all bids."
                onConfirm={handleDeleteConfirm}
                onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
}

export default MyRequests;