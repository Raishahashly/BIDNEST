import "./RequestCard.css";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getBidsByRequest } from "../../services/bidService";
import { FiCalendar, FiClock, FiDollarSign, FiMapPin, FiTrash2, FiTag, FiFileText } from "react-icons/fi";

function RequestCard({ request, onDelete }) {
    const [bidsCount, setBidsCount] = useState(0);

    useEffect(() => {
        if (request.status === "PENDING") {
            loadBidsCount();
        }
    }, [request]);

    const loadBidsCount = async () => {
        try {
            const response = await getBidsByRequest(request.id);
            if (response.data) {
                setBidsCount(response.data.length);
            }
        } catch (e) {
            console.error(e);
        }
    };

    // Determine status badge class
    const getStatusClass = (status) => {
        const s = status ? status.toUpperCase() : "PENDING";
        if (s === "PENDING") return "badge-pending";
        if (s === "ACCEPTED" || s === "ASSIGNED") return "badge-accepted";
        if (s === "IN_PROGRESS" || s === "PROGRESS") return "badge-progress";
        if (s === "COMPLETED") return "badge-completed";
        return "badge-cancelled"; // CANCELLED or REJECTED
    };

    const getStatusLabel = (status) => {
        const s = status ? status.toUpperCase() : "PENDING";
        if (s === "PENDING") return "Pending Bids";
        if (s === "ASSIGNED" || s === "ACCEPTED") return "Provider Assigned";
        if (s === "IN_PROGRESS") return "In Progress";
        if (s === "COMPLETED") return "Completed";
        if (s === "CANCELLED") return "Cancelled";
        return s;
    };

    const isPending = request.status === "PENDING" || !request.status;
    const isBooked = ["ACCEPTED", "ASSIGNED", "IN_PROGRESS", "COMPLETED", "CANCELLED"].includes(request.status?.toUpperCase());

    return (
        <div className="request-card fade">
            <div className="card-header">
                <span className={`badge ${getStatusClass(request.status)}`}>
                    {getStatusLabel(request.status)}
                </span>
                {isPending && onDelete && (
                    <button 
                        onClick={() => onDelete(request.id)} 
                        className="delete-req-btn"
                        title="Delete Request"
                    >
                        <FiTrash2 />
                    </button>
                )}
            </div>

            <div className="card-body">
                <h3>{request.title}</h3>
                
                <span className="category-tag">
                    <FiTag /> {request.category?.name || request.category || "General Service"}
                </span>

                <p className="description-text">
                    <FiFileText /> {request.description}
                </p>

                <div className="details-grid">
                    <div className="detail-item">
                        <FiMapPin />
                        <span>{request.address}</span>
                    </div>
                    <div className="detail-item">
                        <FiDollarSign />
                        <span>Budget: <strong>₹{request.budget}</strong></span>
                    </div>
                    <div className="detail-item">
                        <FiCalendar />
                        <span>{request.preferredDate}</span>
                    </div>
                    <div className="detail-item">
                        <FiClock />
                        <span>{request.preferredTime || "Anytime"}</span>
                    </div>
                </div>
            </div>

            <div className="card-footer">
                {isPending ? (
                    <Link to={`/customer/request/${request.id}/bids`} className="action-btn view-bids-btn">
                        View Bids ({bidsCount})
                    </Link>
                ) : (
                    <Link to={`/customer/booking/${request.id}`} className="action-btn booking-details-btn">
                        Booking Details
                    </Link>
                )}
            </div>
        </div>
    );
}

export default RequestCard;