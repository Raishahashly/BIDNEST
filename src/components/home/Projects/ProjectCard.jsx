import "./ProjectCard.css";
import { useNavigate } from "react-router-dom";
import { FiMapPin } from "react-icons/fi";
import { FaTools } from "react-icons/fa";

function ProjectCard({ project }) {
  const navigate = useNavigate();

  const handleAction = () => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      alert("Please login to submit bids or manage service requests.");
      navigate("/login");
      return;
    }

    try {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.role === "PROVIDER") {
        navigate("/provider");
      } else if (parsedUser.role === "CUSTOMER") {
        navigate("/customer");
      } else {
        navigate("/admin");
      }
    } catch (e) {
      navigate("/login");
    }
  };

  return (
    <div className="project-card">
      <div className="project-image">
        <FaTools />
      </div>

      <div className="project-content">
        <span className="category">
          {project.category}
        </span>

        <h3>
          {project.title}
        </h3>

        <p className="location">
          <FiMapPin />
          {project.location}
        </p>

        <div className="project-details">
          <div>
            <h4>₹{project.budget}</h4>
            <span>Budget</span>
          </div>

          <div>
            <h4>{project.bids}</h4>
            <span>Bids</span>
          </div>

          <div>
            <h4>{project.days} Days</h4>
            <span>Remaining</span>
          </div>
        </div>

        <button onClick={handleAction}>
          Bid Now
        </button>
      </div>
    </div>
  );
}

export default ProjectCard;