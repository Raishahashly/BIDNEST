import "./Hero.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiMapPin,
  FiTool,
  FiDollarSign,
  FiArrowRight
} from "react-icons/fi";

function Hero() {
  const navigate = useNavigate();
  
  // Search state variables
  const [location, setLocation] = useState("");
  const [service, setService] = useState("");
  const [budget, setBudget] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    // Redirect to specialists list with search queries
    navigate(`/providers?location=${encodeURIComponent(location)}&service=${encodeURIComponent(service)}&budget=${encodeURIComponent(budget)}`);
  };

  const handleFeaturedProjectClick = () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      alert("Please login to view project bids or submit quotes.");
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.role === "CUSTOMER") {
        navigate("/customer");
      } else if (parsedUser.role === "PROVIDER") {
        navigate("/provider");
      } else {
        navigate("/admin");
      }
    } catch (e) {
      navigate("/login");
    }
  };

  return (
    <section className="hero">
      <div className="hero-container">
        {/* LEFT */}
        <div className="hero-left fade">
          <span className="hero-tag">
            India's Smart Home Service Marketplace
          </span>

          <h1>
            Find Trusted
            <span> Home Service </span>
            Professionals
          </h1>

          <p>
            Post your service request, receive competitive bids
            from verified professionals and hire the best provider
            in minutes.
          </p>

          <form className="search-card" onSubmit={handleSearch}>
            <div className="search-item">
              <FiMapPin />
              <input
                type="text"
                placeholder="Location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>

            <div className="search-item">
              <FiTool />
              <input
                type="text"
                placeholder="Service Needed (e.g. AC, Electrician)"
                value={service}
                onChange={(e) => setService(e.target.value)}
              />
            </div>

            <div className="search-item">
              <FiDollarSign />
              <input
                type="number"
                placeholder="Max Budget"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              />
            </div>

            <button type="submit">
              Get Quotes
            </button>
          </form>
        </div>

        {/* RIGHT */}
        <div className="hero-right fade">
          <div className="project-card">
            <div className="project-image">
              🏡
            </div>

            <div className="project-body">
              <span className="project-status">
                Featured Project
              </span>

              <h3>Kitchen Renovation</h3>
              <p className="location">
                📍 Kakkanad, Kochi
              </p>

              <div className="project-info">
                <div>
                  <h4>₹25,000</h4>
                  <small>Budget</small>
                </div>

                <div>
                  <h4>8</h4>
                  <small>Bids</small>
                </div>

                <div>
                  <h4>2 Days</h4>
                  <small>Open</small>
                </div>
              </div>

              <button className="view-btn" onClick={handleFeaturedProjectClick}>
                View Details
                <FiArrowRight />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Hero;