import "./SpecialistCard.css";
import { useState } from "react";
import { FaUserCircle, FaStar, FaRegTimesCircle } from "react-icons/fa";
import { MdVerified } from "react-icons/md";
import { FiMapPin, FiActivity, FiTag, FiPhone, FiDollarSign } from "react-icons/fi";
import { useToast } from "../../../context/ToastContext";
import { inviteProvider } from "../../../services/userService";

function SpecialistCard({ provider }) {
  const [showProfileModal, setShowProfileModal] = useState(false);
  const { showToast } = useToast();

  const handleInvite = async () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      showToast("Please login as a customer to invite specialists.", "warning");
      return;
    }
    
    try {
      const user = JSON.parse(storedUser);
      if (user.role !== "CUSTOMER") {
        showToast("Only customers can invite specialists to bid on requests.", "warning");
        return;
      }

      // Send actual email invitation via backend
      await inviteProvider(provider.id, user.id);

      // Create a mock notification for the provider
      const notifs = JSON.parse(localStorage.getItem("mock_notifications") || "[]");
      notifs.push({
          id: Date.now(),
          providerId: provider.id,
          message: `Customer ${user.name} invited you to bid on their service requests in ${user.location || "Kochi"}. Contact: ${user.phone}`,
          createdAt: new Date().toLocaleString(),
          read: false
      });
      localStorage.setItem("mock_notifications", JSON.stringify(notifs));

      showToast(`Invitation sent successfully to ${provider.name}!`, "success");
      setShowProfileModal(false);
    } catch (e) {
      showToast("Authentication error. Please login again.", "error");
    }
  };

  const rating = provider.rating || 4.8;
  const completedJobs = provider.completedJobs || 12;

  return (
    <>
      <div className="provider-card fade">
        <div className="provider-image">
          {provider.profileImage ? (
            <img src={provider.profileImage} alt={provider.name} />
          ) : (
            <FaUserCircle />
          )}
        </div>

        <div className="provider-content">
          <div className="provider-header">
            <h3>{provider.name}</h3>
            {provider.verified && <MdVerified className="verified" />}
          </div>

          <p className="provider-category">
            {provider.serviceCategory}
          </p>

          <div className="provider-rating">
            <FaStar className="star" />
            <span>{rating} ({completedJobs} jobs)</span>
          </div>

          <p>
            Experience: <strong> {provider.experience} Years</strong>
          </p>

          <p>
            Starting From: <strong> ₹{provider.startingPrice}</strong>
          </p>

          <div className="provider-buttons">
            <button className="view-profile" onClick={() => setShowProfileModal(true)}>
              View Profile
            </button>
            <button className="invite-btn" onClick={handleInvite}>
              Invite
            </button>
          </div>
        </div>
      </div>

      {/* Profile Detail Modal */}
      {showProfileModal && (
        <div className="modal-overlay fade" onClick={() => setShowProfileModal(false)}>
          <div className="provider-profile-modal" onClick={e => e.stopPropagation()}>
            <button className="modal-close-icon" onClick={() => setShowProfileModal(false)}>
              <FaRegTimesCircle />
            </button>
            
            <div className="modal-profile-header">
              <div className="modal-profile-avatar">
                {provider.profileImage ? (
                  <img src={provider.profileImage} alt={provider.name} />
                ) : (
                  <FaUserCircle />
                )}
              </div>
              <h2>{provider.name}</h2>
              <span className="modal-category">{provider.serviceCategory}</span>
              <div className="modal-badge-row">
                {provider.verified && <span className="badge badge-completed">Verified</span>}
                <span className="badge badge-accepted">★ {rating} Rating</span>
                <span className="badge badge-progress">{completedJobs} Jobs Done</span>
              </div>
            </div>

            <div className="modal-profile-body">
              <h3>About</h3>
              <p className="about-text">
                {provider.about || `Hello! I am a professional ${provider.serviceCategory} expert. I offer premium home maintenance services with high customer satisfaction.`}
              </p>

              <div className="profile-details-list">
                <div className="details-list-item">
                  <FiActivity />
                  <span>Experience: <strong>{provider.experience} Years</strong></span>
                </div>
                <div className="details-list-item">
                  <FiDollarSign />
                  <span>Starting Quote: <strong>₹{provider.startingPrice}</strong></span>
                </div>
                <div className="details-list-item">
                  <FiMapPin />
                  <span>Service Area: <strong>{provider.serviceArea || provider.location || "Kochi"}</strong></span>
                </div>
                <div className="details-list-item">
                  <FiTag />
                  <span>Skills: <strong>{provider.skills || provider.serviceCategory}</strong></span>
                </div>
                <div className="details-list-item">
                  <FiPhone />
                  <span>Phone: <strong>{provider.phone || "+91 99887 76655"}</strong></span>
                </div>
              </div>
            </div>

            <button onClick={handleInvite} className="modal-invite-btn">
              Invite to Bid
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default SpecialistCard;