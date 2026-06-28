import "./ViewBids.css";
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getBidsByRequest, updateBidStatus } from "../../services/bidService";
import { getAllRequests, updateRequest } from "../../services/requestService";
import { useToast } from "../../context/ToastContext";
import ConfirmModal from "../../components/common/Modal/ConfirmModal";
import { FiArrowLeft, FiClock, FiDollarSign, FiMessageSquare, FiCalendar, FiCheck } from "react-icons/fi";
import { FaStar, FaUserCircle } from "react-icons/fa";

function ViewBids() {
    const { id } = useParams(); // Request ID
    const navigate = useNavigate();
    const { showToast } = useToast();
    
    const [request, setRequest] = useState(null);
    const [bids, setBids] = useState([]);
    const [loading, setLoading] = useState(true);
    const [bookingLoading, setBookingLoading] = useState(false);

    // Custom confirm modal state
    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        bid: null
    });

    useEffect(() => {
        loadRequestAndBids();
    }, [id]);

    const loadRequestAndBids = async () => {
        setLoading(true);
        try {
            const reqsResponse = await getAllRequests();
            const currentReq = reqsResponse.data.find(r => Number(r.id) === Number(id));
            setRequest(currentReq);

            const bidsResponse = await getBidsByRequest(id);
            setBids(bidsResponse.data || []);
        } catch (error) {
            console.error("Error loading bids:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleBookTrigger = (bid) => {
        setConfirmModal({
            isOpen: true,
            bid
        });
    };

    const handleBookConfirm = async () => {
        const { bid } = confirmModal;
        setConfirmModal(prev => ({ ...prev, isOpen: false }));
        setBookingLoading(true);

        const customer = JSON.parse(localStorage.getItem("user") || "{}");
        const providerName = bid.provider?.name || "this provider";
        
        try {
            // 1. Accept the chosen bid
            await updateBidStatus(bid.id, "ACCEPTED");

            // 2. Reject other bids
            const otherBids = bids.filter(b => b.id !== bid.id);
            for (let otherBid of otherBids) {
                await updateBidStatus(otherBid.id, "REJECTED");
            }

            // 3. Update request status to ASSIGNED and save booking details
            const updatedReq = {
                ...request,
                status: "ASSIGNED",
                bookedProvider: bid.provider,
                finalBudget: bid.amount,
                estimatedArrival: bid.duration || "2 hours",
                bookingDate: new Date().toLocaleDateString(),
                bookingTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            await updateRequest(request.id, updatedReq);

            // 4. Save booking history locally
            const bookings = JSON.parse(localStorage.getItem("mock_bookings") || "[]");
            bookings.push({
                id: Date.now(),
                requestId: request.id,
                requestTitle: request.title,
                category: request.category?.name || request.category,
                address: request.address,
                budget: bid.amount,
                preferredDate: request.preferredDate,
                preferredTime: request.preferredTime,
                provider: bid.provider,
                status: "ASSIGNED",
                createdAt: new Date().toISOString()
            });
            localStorage.setItem("mock_bookings", JSON.stringify(bookings));

            // 5. Send notification to the provider dashboard
            const notifs = JSON.parse(localStorage.getItem("mock_notifications") || "[]");
            notifs.push({
                id: Date.now(),
                providerId: bid.provider.id,
                message: `New Assigned Job! Customer ${customer.name} booked you for "${request.title}" (Quote: ₹${bid.amount}).`,
                createdAt: new Date().toLocaleString(),
                read: false
            });
            localStorage.setItem("mock_notifications", JSON.stringify(notifs));

            showToast(`Successfully booked ${providerName}!`, "success");
            navigate(`/customer/booking/${request.id}`);
        } catch (error) {
            console.error("Booking error:", error);
            showToast("Failed to confirm booking.", "error");
        } finally {
            setBookingLoading(false);
        }
    };

    if (loading) return <div className="loading-spinner" style={{ marginTop: "120px" }}></div>;
    if (!request) return (
        <div className="container" style={{ marginTop: "120px", textAlign: "center" }}>
            <h2>Request not found</h2>
            <Link to="/customer">Go back to dashboard</Link>
        </div>
    );

    return (
        <div className="view-bids-page">
            <div className="container">
                <div className="page-header">
                    <Link to="/customer" className="back-link">
                        <FiArrowLeft /> Back to Dashboard
                    </Link>
                    <h1>Compare Quotes for "{request.title}"</h1>
                    <p className="request-sub">
                        Posted on {request.preferredDate} • Budget: ₹{request.budget} • Status: <strong>{request.status}</strong>
                    </p>
                </div>

                {bids.length === 0 ? (
                    <div className="empty-bids-state fade">
                        <FiClock />
                        <h3>Waiting for Quotes</h3>
                        <p>Service providers are reviewing your request. Bids will appear here as soon as they are submitted.</p>
                        <Link to="/customer" className="btn-secondary">Return to Dashboard</Link>
                    </div>
                ) : (
                    <div className="bids-grid">
                        {bids.map((bid) => {
                            const provider = bid.provider || {};
                            const rating = provider.rating || 4.7;
                            const completedJobs = provider.completedJobs || 18;
                            const experience = provider.experience || 3;
                            
                            return (
                                <div key={bid.id} className="provider-bid-card fade">
                                    <div className="provider-profile-section">
                                        <div className="provider-avatar">
                                            {provider.profileImage ? (
                                                <img src={provider.profileImage} alt={provider.name} />
                                            ) : (
                                                <FaUserCircle />
                                            )}
                                        </div>
                                        <div className="provider-meta">
                                            <h3>{provider.name || "Specialist"}</h3>
                                            <span className="experience-tag">{experience} Years Exp</span>
                                            <div className="provider-rating">
                                                <FaStar className="star-icon" />
                                                <span>{rating} ({completedJobs} jobs)</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="bid-details-section">
                                        <div className="bid-metric">
                                            <span className="metric-label">Bid Amount</span>
                                            <span className="metric-value price">₹{bid.amount}</span>
                                        </div>
                                        <div className="bid-metric">
                                            <span className="metric-label">Estimated Arrival</span>
                                            <span className="metric-value"><FiClock /> {bid.duration || "2 Hours"}</span>
                                        </div>
                                        <div className="bid-metric">
                                            <span className="metric-label">Availability</span>
                                            <span className="metric-value"><FiCalendar /> {bid.availability || "Flexible"}</span>
                                        </div>
                                    </div>

                                    <div className="bid-message-box">
                                        <h4><FiMessageSquare /> Provider Message:</h4>
                                        <p>"{bid.message || "I am available to assist you with this request. Let me know when is a good time!"}"</p>
                                    </div>

                                    <div className="bid-card-actions">
                                        {bid.status === "ACCEPTED" ? (
                                            <div className="accepted-label">
                                                <FiCheck /> Booked & Assigned
                                            </div>
                                        ) : request.status === "PENDING" ? (
                                            <button 
                                                onClick={() => handleBookTrigger(bid)} 
                                                className="book-now-btn"
                                                disabled={bookingLoading}
                                            >
                                                Book Now
                                            </button>
                                        ) : (
                                            <button className="book-now-btn disabled" disabled>
                                                Not Available
                                            </button>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Custom Confirm Modal */}
            <ConfirmModal
                isOpen={confirmModal.isOpen}
                title="Book Service Specialist"
                message={confirmModal.bid ? `Are you sure you want to book ${confirmModal.bid.provider?.name} for ₹${confirmModal.bid.amount}? This will award the job and close bids.` : ""}
                onConfirm={handleBookConfirm}
                onCancel={() => setConfirmModal(prev => ({ ...prev, isOpen: false }))}
            />
        </div>
    );
}

export default ViewBids;
