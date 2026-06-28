import "./Footer.css";
import { Link } from "react-router-dom";
import { FiFacebook, FiTwitter, FiInstagram, FiLinkedin, FiMail, FiPhone, FiMapPin } from "react-icons/fi";

function Footer() {
    const handleCategoryClick = (category) => {
        // Scroll to top when navigating
        window.scrollTo(0, 0);
    };

    return (
        <footer className="main-footer">
            <div className="container">
                <div className="footer-grid">
                    {/* Column 1: Brand Info */}
                    <div className="footer-col brand-col">
                        <Link to="/" className="footer-logo" onClick={() => window.scrollTo(0, 0)}>
                            BidNest<span>.</span>
                        </Link>
                        <p className="brand-desc">
                            India's leading smart marketplace connecting verified home service specialists with residential and commercial service requests. Receive instant bids and hire the best.
                        </p>
                        <div className="social-links">
                            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                                <FiFacebook />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noreferrer" aria-label="Twitter">
                                <FiTwitter />
                            </a>
                            <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                                <FiInstagram />
                            </a>
                            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn">
                                <FiLinkedin />
                            </a>
                        </div>
                    </div>

                    {/* Column 2: Popular Categories */}
                    <div className="footer-col">
                        <h3>Discover Services</h3>
                        <ul>
                            <li>
                                <Link to="/providers?service=AC%20Repair" onClick={() => handleCategoryClick("AC Repair")}>
                                    AC Installation & Repair
                                </Link>
                            </li>
                            <li>
                                <Link to="/providers?service=Electrician" onClick={() => handleCategoryClick("Electrician")}>
                                    Electrical Maintenance
                                </Link>
                            </li>
                            <li>
                                <Link to="/providers?service=Plumber" onClick={() => handleCategoryClick("Plumber")}>
                                    Plumbing & Leak Repairs
                                </Link>
                            </li>
                            <li>
                                <Link to="/providers?service=Cleaning" onClick={() => handleCategoryClick("Cleaning")}>
                                    Home Deep Cleaning
                                </Link>
                            </li>
                            <li>
                                <Link to="/providers?service=Painter" onClick={() => handleCategoryClick("Painter")}>
                                    Interior & Exterior Painting
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Providers */}
                    <div className="footer-col">
                        <h3>For Professionals</h3>
                        <ul>
                            <li>
                                <Link to="/register" onClick={() => window.scrollTo(0, 0)}>
                                    Join as Service Specialist
                                </Link>
                            </li>
                            <li>
                                <Link to="/login" onClick={() => window.scrollTo(0, 0)}>
                                    Specialist Login
                                </Link>
                            </li>
                            <li>
                                <Link to="/" onClick={() => window.scrollTo(0, 0)}>
                                    Success Stories
                                </Link>
                            </li>
                            <li>
                                <Link to="/" onClick={() => window.scrollTo(0, 0)}>
                                    Service Policies
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Column 4: Contact & Support */}
                    <div className="footer-col contact-col">
                        <h3>Contact Us</h3>
                        <div className="contact-details">
                            <div className="contact-item">
                                <FiMapPin />
                                <span>Infopark Campus, Kakkanad, Kochi, KL - 682030</span>
                            </div>
                            <div className="contact-item">
                                <FiPhone />
                                <span>+91 484 290 8877</span>
                            </div>
                            <div className="contact-item">
                                <FiMail />
                                <span>support@bidnest.com</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Bottom Bar */}
                <div className="footer-bottom">
                    <p>&copy; {new Date().getFullYear()} BidNest Services Private Limited. All rights reserved.</p>
                    <div className="footer-bottom-links">
                        <Link to="/" onClick={() => window.scrollTo(0, 0)}>Privacy Policy</Link>
                        <Link to="/" onClick={() => window.scrollTo(0, 0)}>Terms of Service</Link>
                        <Link to="/" onClick={() => window.scrollTo(0, 0)}>Help & FAQ</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
