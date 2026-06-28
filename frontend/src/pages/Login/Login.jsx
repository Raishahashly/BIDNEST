import "./Login.css";
import { useState } from "react";
import { login } from "../../services/authService";
import { useNavigate, Link } from "react-router-dom";

function Login() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setErrorMsg("");

        try {
            const response = await login({ email, password });

            localStorage.setItem("user", JSON.stringify(response.data));

            // Clean, non-redundant redirection
            if (response.data.role === "CUSTOMER") {
                navigate("/customer");
            } else if (response.data.role === "PROVIDER") {
                navigate("/provider");
            } else {
                navigate("/admin");
            }
        } catch (error) {
            console.error(error);
            setErrorMsg(
                error.response?.data?.message ||
                "Invalid Email or Password. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card fade">
                <div className="login-header">
                    <h2>BidNest</h2>
                    <p>Post Your Need. Compare Quotes. Hire with Confidence.</p>
                </div>

                <form className="login-form" onSubmit={handleLogin}>
                    <h1>Welcome Back</h1>

                    {errorMsg && <div className="error-banner">{errorMsg}</div>}

                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="name@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" disabled={loading}>
                        {loading ? <span className="btn-spinner"></span> : "Login"}
                    </button>

                    <p className="auth-redirect">
                        Don't have an account? <Link to="/register">Register here</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}

export default Login;