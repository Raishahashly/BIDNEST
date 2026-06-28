import "./RequestForm.css";
import { useState } from "react";
import { createRequest } from "../../services/requestService";
import { useToast } from "../../context/ToastContext";

const CATEGORIES = [
    { id: 1, name: "AC Repair" },
    { id: 2, name: "Electrician" },
    { id: 3, name: "Plumber" },
    { id: 4, name: "Painter" },
    { id: 5, name: "Cleaning" },
    { id: 6, name: "Carpenter" },
    { id: 7, name: "Home Appliance Repair" },
    { id: 8, name: "Salon" }
];

function RequestForm({ onSuccess }) {
    const user = JSON.parse(localStorage.getItem("user"));
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [request, setRequest] = useState({
        customer: user,
        category: {
            id: 1,
            name: "AC Repair"
        },
        title: "",
        description: "",
        address: user.location || "", // Prefill from user profile location
        preferredDate: "",
        preferredTime: "",
        budget: ""
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setRequest(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleCategoryChange = (e) => {
        const catId = Number(e.target.value);
        const selectedCat = CATEGORIES.find(c => c.id === catId);
        setRequest(prev => ({
            ...prev,
            category: selectedCat
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            await createRequest(request);
            showToast("Service Request Posted Successfully!", "success");
            
            // Reset form
            setRequest({
                customer: user,
                category: { id: 1, name: "AC Repair" },
                title: "",
                description: "",
                address: user.location || "",
                preferredDate: "",
                preferredTime: "",
                budget: ""
            });

            if (onSuccess) {
                onSuccess(); // Switch tab back to requests
            }
        } catch (error) {
            console.error(error);
            showToast("Unable to post service request. Please try again.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="request-form-card fade">
            <h2>Post New Service Request</h2>
            <p className="form-sub">Describe the service you need and receive quotes from certified professionals.</p>
            
            <form onSubmit={handleSubmit}>
                <div className="form-grid-2">
                    <div className="form-group-req">
                        <label htmlFor="req-title">Service Title</label>
                        <input
                            id="req-title"
                            type="text"
                            name="title"
                            placeholder="e.g. Need kitchen plumbing repairs"
                            value={request.title}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group-req">
                        <label htmlFor="req-category">Category</label>
                        <select
                            id="req-category"
                            value={request.category.id}
                            onChange={handleCategoryChange}
                            required
                        >
                            {CATEGORIES.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group-req full-width">
                        <label htmlFor="req-description">Describe your work</label>
                        <textarea
                            id="req-description"
                            name="description"
                            placeholder="Detail the work scope, specific requirements, and any materials provided..."
                            value={request.description}
                            onChange={handleChange}
                            rows={4}
                            required
                        />
                    </div>

                    <div className="form-group-req full-width">
                        <label htmlFor="req-address">Service Address</label>
                        <input
                            id="req-address"
                            type="text"
                            name="address"
                            placeholder="e.g. Block A, Skyline Apartments, Kakkanad"
                            value={request.address}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group-req">
                        <label htmlFor="req-date">Preferred Date</label>
                        <input
                            id="req-date"
                            type="date"
                            name="preferredDate"
                            value={request.preferredDate}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group-req">
                        <label htmlFor="req-time">Preferred Time</label>
                        <input
                            id="req-time"
                            type="time"
                            name="preferredTime"
                            value={request.preferredTime}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group-req">
                        <label htmlFor="req-budget">Budget (₹)</label>
                        <input
                            id="req-budget"
                            type="number"
                            name="budget"
                            placeholder="Maximum budget you are willing to pay"
                            value={request.budget}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <button type="submit" disabled={loading} className="submit-req-btn">
                    {loading ? <span className="btn-spinner"></span> : "Post Request"}
                </button>
            </form>
        </div>
    );
}

export default RequestForm;