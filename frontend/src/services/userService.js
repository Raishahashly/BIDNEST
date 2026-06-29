import api from "./api";

const DEFAULT_PROVIDERS = [
    {
        id: 101,
        name: "Rajesh Kumar",
        email: "rajesh@example.com",
        phone: "9876543201",
        role: "PROVIDER",
        serviceCategory: "AC Repair",
        experience: 5,
        location: "Kochi",
        serviceArea: "Kochi",
        startingPrice: 399,
        skills: "AC Installation, Gas Refilling, Filter Cleaning",
        rating: 4.9,
        completedJobs: 32,
        verified: true,
        profileImage: ""
    },
    {
        id: 102,
        name: "Anil Joseph",
        email: "anil@example.com",
        phone: "9876543202",
        role: "PROVIDER",
        serviceCategory: "Electrician",
        experience: 8,
        location: "Kakkanad",
        serviceArea: "Kakkanad",
        startingPrice: 299,
        skills: "House Wiring, Fan Repair, Short Circuit Fixes",
        rating: 4.8,
        completedJobs: 54,
        verified: true,
        profileImage: ""
    },
    {
        id: 103,
        name: "Saju Varghese",
        email: "saju@example.com",
        phone: "9876543203",
        role: "PROVIDER",
        serviceCategory: "Plumber",
        experience: 6,
        location: "Edapally",
        serviceArea: "Edapally",
        startingPrice: 199,
        skills: "Pipe Leakage, Tap Fitting, Clog Removal",
        rating: 4.7,
        completedJobs: 41,
        verified: false,
        profileImage: ""
    },
    {
        id: 104,
        name: "Priya Nair",
        email: "priya@example.com",
        phone: "9876543204",
        role: "PROVIDER",
        serviceCategory: "Cleaning",
        experience: 4,
        location: "Kochi",
        serviceArea: "Kochi",
        startingPrice: 499,
        skills: "Deep Home Cleaning, Kitchen Cleaning",
        rating: 4.6,
        completedJobs: 28,
        verified: true,
        profileImage: ""
    }
];

// Helper to initialize and retrieve mock providers
const getMockProviders = () => {
    const stored = localStorage.getItem("mock_providers");
    if (!stored) {
        localStorage.setItem("mock_providers", JSON.stringify(DEFAULT_PROVIDERS));
        return DEFAULT_PROVIDERS;
    }
    try {
        return JSON.parse(stored);
    } catch (e) {
        return DEFAULT_PROVIDERS;
    }
};

export const getProviders = async () => {
    try {
        const response = await api.get("/user/providers");
        // Merge real backend providers with mock providers to show both
        const localProvs = getMockProviders();
        const merged = [...response.data];
        
        // Add local ones if they aren't already fetched from backend
        localProvs.forEach(lp => {
            if (!merged.some(p => p.email === lp.email)) {
                merged.push(lp);
            }
        });
        return { data: merged };
    } catch (error) {
        console.warn("Backend GET /user/providers failed. Returning local mock providers.", error);
        return { data: getMockProviders() };
    }
};

export const updateUserProfile = async (userId, userData) => {
    try {
        const response = await api.put(`/user/${userId}`, userData);
        return response;
    } catch (error) {
        console.warn(`Backend PUT /user/${userId} failed. Updating local mock user state.`, error);
        
        // Also update inside mock_providers if it is a provider
        const storedProvs = getMockProviders();
        const idx = storedProvs.findIndex(p => Number(p.id) === Number(userId));
        if (idx !== -1) {
            storedProvs[idx] = { ...storedProvs[idx], ...userData };
            localStorage.setItem("mock_providers", JSON.stringify(storedProvs));
        }

        const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
        const updatedUser = { ...currentUser, ...userData };
        localStorage.setItem("user", JSON.stringify(updatedUser));
        return { data: updatedUser };
    }
};

export const inviteProvider = async (providerId, customerId) => {
    try {
        const response = await api.post(`/user/invite?providerId=${providerId}&customerId=${customerId}`);
        return response;
    } catch (error) {
        console.warn("Backend POST /user/invite failed. Triggering fallback.", error);
        return { data: "Invited successfully" };
    }
};