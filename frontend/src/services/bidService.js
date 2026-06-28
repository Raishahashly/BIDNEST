import api from "./api";

// Helper to get local mock data if backend fails
const getMockBids = () => {
    return JSON.parse(localStorage.getItem("mock_bids") || "[]");
};

const saveMockBids = (bids) => {
    localStorage.setItem("mock_bids", JSON.stringify(bids));
};

export const submitBid = async (bid) => {
    try {
        const response = await api.post("/bid", bid);
        return response;
    } catch (error) {
        console.warn("Backend /bid POST failed. Saving mock bid locally.", error);
        const bids = getMockBids();
        const newBid = {
            id: Date.now(),
            ...bid,
            status: "PENDING",
            createdAt: new Date().toISOString()
        };
        bids.push(newBid);
        saveMockBids(bids);
        return { data: newBid };
    }
};

export const getBidsByRequest = async (requestId) => {
    try {
        // Try standard endpoints
        const response = await api.get(`/bid/request/${requestId}`);
        return response;
    } catch (error) {
        try {
            const response = await api.get(`/request/${requestId}/bids`);
            return response;
        } catch (err) {
            console.warn(`Backend /bid/request/${requestId} failed. Returning local mock bids.`, err);
            const bids = getMockBids();
            const requestBids = bids.filter(b => Number(b.request?.id || b.requestId) === Number(requestId));
            return { data: requestBids };
        }
    }
};

export const getBidsByProvider = async (providerId) => {
    try {
        const response = await api.get(`/bid/provider/${providerId}`);
        return response;
    } catch (error) {
        console.warn(`Backend /bid/provider/${providerId} failed. Returning local mock bids.`, error);
        const bids = getMockBids();
        const providerBids = bids.filter(b => Number(b.provider?.id || b.providerId) === Number(providerId));
        return { data: providerBids };
    }
};

export const updateBidStatus = async (bidId, status) => {
    try {
        const response = await api.put(`/bid/${bidId}/status`, null, {
            params: { status }
        });
        return response;
    } catch (error) {
        try {
            const response = await api.put(`/bid/${bidId}`, { status });
            return response;
        } catch (err) {
            console.warn(`Backend /bid/${bidId} status update failed. Updating local mock bid status.`, err);
            const bids = getMockBids();
            const bidIdx = bids.findIndex(b => Number(b.id) === Number(bidId));
            if (bidIdx !== -1) {
                bids[bidIdx].status = status;
                saveMockBids(bids);
                return { data: bids[bidIdx] };
            }
            return { data: { id: bidId, status } };
        }
    }
};
