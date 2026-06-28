import "./BookingDetails.css";
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getAllRequests, updateRequest } from "../../services/requestService";
import { updateBidStatus, getBidsByRequest } from "../../services/bidService";
import { useToast } from "../../context/ToastContext";
import ConfirmModal from "../../components/common/Modal/ConfirmModal";
import { FiArrowLeft, FiPhone, FiMapPin, FiCalendar, FiClock, FiDollarSign, FiUser, FiInfo } from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";

function BookingDetails() {
    const { id } = useParams(); // Request ID
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [request, setRequest] = useState(null);
    const [provider, setProvider] = useState(null);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);
    const [showCallModal, setShowCallModal] = useState(false);

    // Custom confirm modal state
    const [confirmOpen, setConfirmOpen] = useState(false);

    useEffect(() => {
        loadBookingDetails();
    }, [id]);

    const loadBookingDetails = async () => {
        setLoading(true);
        try {
            const reqsResponse = await getAllRequests();
            const currentReq = reqsResponse.data.find(r => Number(r.id) === Number(id));
            setRequest(currentReq);

            if (currentReq) {
                if (currentReq.bookedProvider) {
                    setProvider(currentReq.bookedProvider);
                } else {
                    const bidsResponse = await getBidsByRequest(currentReq.id);
                    const acceptedBid = bidsResponse.data?.find(b => b.status === "ACCEPTED");
                    if (acceptedBid) {
                        setProvider(acceptedBid.provider);
                    }
                }
            }
        } catch (error) {
            console.error("Error loading booking details:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelTrigger = () => {
        setConfirmOpen(true);
    };

    const handleCancelConfirm = async () => {
        setConfirmOpen(false);
        setCancelling(true);
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        
        try {
            // 1. Revert request status to PENDING (so other providers can bid)
            const updatedReq = {
                ...request,
                status: "PENDING",
                bookedProvider: null,
                finalBudget: null
            };
            await updateRequest(request.id, updatedReq);

            // 2. Revert the accepted bid status back to PENDING
            const bidsResponse = await getBidsByRequest(request.id);
            const acceptedBid = bidsResponse.data?.find(b => b.status === "ACCEPTED");
            if (acceptedBid) {
                await updateBidStatus(acceptedBid.id, "PENDING");
            }

            // 3. Remove/update from local mock bookings
            const mockBookings = JSON.parse(localStorage.getItem("mock_bookings") || "[]");
            const filtered = mockBookings.filter(b => Number(b.requestId) !== Number(request.id));
            localStorage.setItem("mock_bookings", JSON.stringify(filtered));

            // 4. Send cancellation notification to provider dashboard
            if (provider) {
                const notifs = JSON.parse(localStorage.getItem("mock_notifications") || "[]");
                notifs.push({
                    id: Date.now(),
                    providerId: provider.id,
                    message: `Booking Cancelled: Customer ${user.name} cancelled their booking for your quote on "${request.title}".`,
                    createdAt: new Date().toLocaleString(),
                    read: false
                });
                localStorage.setItem("mock_notifications", JSON.stringify(notifs));
            }

            showToast("Booking cancelled successfully.", "success");
            navigate("/customer");
        } catch (error) {
            console.error("Cancellation error:", error);
            showToast("Failed to cancel booking.", "error");
        } finally {
            setCancelling(false);
        }
    };

    if (loading) return <div className="loading-spinner" style={{ marginTop: "120px" }}></div>;
    if (!request) return (
        <div className="container" style={{ marginTop: "120px", textAlign: "center" }}>
            <h2>Booking details not found</h2>
            <Link to="/customer">Go back to dashboard</Link>
        </div>
    );

    const activeStatus = request.status ? request.status.toUpperCase() : "PENDING";
    const canCancel = activeStatus === "ASSIGNED" || activeStatus === "ACCEPTED";

    const getStepStatus = (stepName) => {
        const statuses = ["PENDING", "ASSIGNED", "ACCEPTED", "IN_PROGRESS", "PROGRESS", "COMPLETED"];
        const currentIdx = statuses.indexOf(activeStatus);
        
        if (stepName === "POSTED") return "completed";
        
        if (stepName === "BOOKED") {
            return currentIdx >= 1 ? "completed" : "pending";
        }
        if (stepName === "ACCEPTED") {
            return activeStatus === "ACCEPTED" || activeStatus === "IN_PROGRESS" || activeStatus === "COMPLETED" ? "completed" : activeStatus === "ASSIGNED" ? "active" : "pending";
        }
        if (stepName === "IN_PROGRESS") {
            return activeStatus === "IN_PROGRESS" || activeStatus === "COMPLETED" ? "completed" : "pending";
        }
        if (stepName === "COMPLETED") {
            return activeStatus === "COMPLETED" ? "completed" : "pending";
        }
        return "pending";
    };

    return (
        <div className="booking-details-page">
            <div className="container">
                <div className="page-header">
                    <Link to="/customer" className="back-link">
                        <FiArrowLeft /> Back to Dashboard
                    </Link>
                    <h1>Booking Details</h1>
                    <p className="booking-sub">Request ID: #{request.id}</p>
                </div>

                <div className="booking-layout">
                    <div className="booking-summary">
                        <div className="detail-card fade">
                            <div className="card-title">
                                <h2>Service Request</h2>
                                <span className={`badge badge-${activeStatus.toLowerCase()}`}>
                                    {activeStatus === "ASSIGNED" ? "Provider Assigned" : activeStatus.replace("_", " ")}
                                </span>
                            </div>
                            <div className="request-info-body">
                                <h3>{request.title}</h3>
                                <p className="description">{request.description}</p>
                                
                                <div className="info-row">
                                    <FiCalendar />
                                    <div>
                                        <small>Scheduled Date</small>
                                        <span>{request.preferredDate}</span>
                                    </div>
                                </div>

                                <div className="info-row">
                                    <FiClock />
                                    <div>
                                        <small>Preferred Time</small>
                                        <span>{request.preferredTime || "Anytime"}</span>
                                    </div>
                                </div>

                                <div className="info-row">
                                    <FiMapPin />
                                    <div>
                                        <small>Service Location</small>
                                        <span>{request.address}</span>
                                    </div>
                                </div>

                                <div className="info-row">
                                    <FiDollarSign />
                                    <div>
                                        <small>Final Budget</small>
                                        <span className="price">₹{request.finalBudget || request.budget}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {provider ? (
                            <div className="detail-card fade delay-1">
                                <div className="card-title">
                                    <h2>Your Service Provider</h2>
                                </div>
                                <div className="provider-info-body">
                                    <div className="provider-profile">
                                        <div className="provider-avatar">
                                            {provider.profileImage ? (
                                                <img src={provider.profileImage} alt={provider.name} />
                                            ) : (
                                                <FaUserCircle />
                                            )}
                                        </div>
                                        <div className="provider-meta">
                                            <h3>{provider.name}</h3>
                                            <p className="category">{provider.serviceCategory || "Specialist"}</p>
                                            <p className="rating">⭐ {provider.rating || "4.8"} ({provider.experience || "3"} Years Exp)</p>
                                        </div>
                                    </div>

                                    <div className="provider-contact">
                                        <button 
                                            onClick={() => setShowCallModal(true)} 
                                            className="call-btn"
                                        >
                                            <FiPhone /> Call Provider
                                        </button>
                                        {canCancel && (
                                            <button 
                                                onClick={handleCancelTrigger} 
                                                disabled={cancelling}
                                                className="cancel-booking-btn"
                                            >
                                                Cancel Booking
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="detail-card warning fade delay-1">
                                <div className="warning-body">
                                    <FiInfo />
                                    <h3>No Assigned Provider</h3>
                                    <p>Please check the bids comparison page to book a professional.</p>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="status-tracker-card fade delay-2">
                        <h2>Track Status</h2>
                        <p className="tracker-sub">Real-time status updates of your home service.</p>

                        <div className="timeline">
                            <div className={`timeline-step ${getStepStatus("POSTED")}`}>
                                <div className="timeline-badge"></div>
                                <div className="timeline-panel">
                                    <h4>Request Posted</h4>
                                    <p>Your request has been successfully posted to the platform.</p>
                                </div>
                            </div>

                            <div className={`timeline-step ${getStepStatus("BOOKED")}`}>
                                <div className="timeline-badge"></div>
                                <div className="timeline-panel">
                                    <h4>Provider Booked</h4>
                                    <p>You have selected and booked {provider?.name || "a provider"}.</p>
                                </div>
                            </div>

                            <div className={`timeline-step ${getStepStatus("ACCEPTED")}`}>
                                <div className="timeline-badge"></div>
                                <div className="timeline-panel">
                                    <h4>Provider Accepted Job</h4>
                                    <p>
                                        {activeStatus === "ASSIGNED" 
                                            ? "Awaiting acceptance from the provider." 
                                            : "The provider has confirmed and accepted the job schedule."}
                                    </p>
                                </div>
                            </div>

                            <div className={`timeline-step ${getStepStatus("IN_PROGRESS")}`}>
                                <div className="timeline-badge"></div>
                                <div className="timeline-panel">
                                    <h4>Work In Progress</h4>
                                    <p>The service specialist is currently carrying out the service.</p>
                                </div>
                            </div>

                            <div className={`timeline-step ${getStepStatus("COMPLETED")}`}>
                                <div className="timeline-badge"></div>
                                <div className="timeline-panel">
                                    <h4>Completed</h4>
                                    <p>Job is finished and payments are processed successfully.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {showCallModal && provider && (
                <div className="modal-overlay fade" onClick={() => setShowCallModal(false)}>
                    <div className="call-modal" onClick={e => e.stopPropagation()}>
                        <h3>Calling Provider</h3>
                        <div className="modal-avatar">
                            <FaUserCircle />
                        </div>
                        <h2>{provider.name}</h2>
                        <p className="phone-num">{provider.phone || "+91 98765 43210"}</p>
                        <p className="call-status">Connecting dialer...</p>
                        <button onClick={() => setShowCallModal(false)} className="close-modal-btn">
                            End Call
                        </button>
                    </div>
                </div>
            )}

            {/* Custom Confirm Modal */}
            <ConfirmModal
                isOpen={confirmOpen}
                title="Cancel Booking"
                message={`Are you sure you want to cancel your booking with ${provider?.name}? This will reopen your request for new quotes.`}
                onConfirm={handleCancelConfirm}
                onCancel={() => setConfirmOpen(false)}
            />
        </div>
    );
}

export default BookingDetails;
