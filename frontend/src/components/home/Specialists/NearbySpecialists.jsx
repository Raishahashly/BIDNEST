import "./NearbySpecialists.css";
import { useEffect, useState } from "react";
import { getProviders } from "../../../services/userService";
import SpecialistCard from "./SpecialistCard";
import { useSearchParams } from "react-router-dom";
import { FiSearch, FiMapPin, FiDollarSign, FiTag } from "react-icons/fi";

const CATEGORIES = [
    "AC Repair",
    "Electrician",
    "Plumber",
    "Painter",
    "Cleaning",
    "Carpenter",
    "Home Appliance Repair",
    "Salon"
];

function NearbySpecialists({ showAll = false }) {
    const [providers, setProviders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchParams, setSearchParams] = useSearchParams();

    // Read URL params
    const urlLocation = searchParams.get("location") || "";
    const urlService = searchParams.get("service") || "";
    const urlBudget = searchParams.get("budget") || "";

    // Filters state
    const [searchName, setSearchName] = useState("");
    const [locationFilter, setLocationFilter] = useState(urlLocation);
    const [categoryFilter, setCategoryFilter] = useState(urlService);
    const [budgetFilter, setBudgetFilter] = useState(urlBudget);

    useEffect(() => {
        loadProviders();
    }, []);

    // Sync state if URL search parameters change
    useEffect(() => {
        setLocationFilter(searchParams.get("location") || "");
        setCategoryFilter(searchParams.get("service") || "");
        setBudgetFilter(searchParams.get("budget") || "");
    }, [searchParams]);

    async function loadProviders() {
        setLoading(true);
        try {
            const response = await getProviders();
            setProviders(response.data || []);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    }

    // Clear filters helper
    const handleClearFilters = () => {
        setSearchName("");
        setLocationFilter("");
        setCategoryFilter("");
        setBudgetFilter("");
        setSearchParams({});
    };

    // Filter logic
    const filteredProviders = providers.filter(prov => {
        // Name search filter
        const matchesName = !searchName || 
            prov.name?.toLowerCase().includes(searchName.toLowerCase()) || 
            prov.skills?.toLowerCase().includes(searchName.toLowerCase());

        // Location filter
        const provLoc = prov.location || prov.serviceArea || "";
        const matchesLocation = !locationFilter || 
            provLoc.toLowerCase().includes(locationFilter.toLowerCase());

        // Category filter
        const provCat = prov.serviceCategory || "";
        const matchesCategory = !categoryFilter || 
            provCat.toLowerCase().includes(categoryFilter.toLowerCase()) || 
            categoryFilter.toLowerCase().includes(provCat.toLowerCase());

        // Budget / Starting Price filter
        const provPrice = prov.startingPrice || 0;
        const matchesBudget = !budgetFilter || 
            Number(provPrice) <= Number(budgetFilter);

        return matchesName && matchesLocation && matchesCategory && matchesBudget;
    });

    const displayProviders = showAll
        ? filteredProviders
        : filteredProviders.slice(0, 4);

    return (
        <section className="specialists">
            <div className="container">
                <div className="section-heading">
                    <h2>{showAll ? "All Service Specialists" : "Nearby Specialists"}</h2>
                    <p>{showAll ? "Filter and find verified professionals to hire." : "Choose verified professionals around you."}</p>
                </div>

                {/* Filter Controls if viewing all */}
                {showAll && (
                    <div className="specialists-filter-card fade">
                        <div className="filter-grid">
                            <div className="filter-input-wrapper">
                                <FiSearch />
                                <input
                                    type="text"
                                    placeholder="Search by name, skills..."
                                    value={searchName}
                                    onChange={(e) => setSearchName(e.target.value)}
                                />
                            </div>

                            <div className="filter-input-wrapper">
                                <FiMapPin />
                                <input
                                    type="text"
                                    placeholder="Filter by city/location"
                                    value={locationFilter}
                                    onChange={(e) => setLocationFilter(e.target.value)}
                                />
                            </div>

                            <div className="filter-input-wrapper">
                                <FiTag />
                                <select
                                    value={categoryFilter}
                                    onChange={(e) => setCategoryFilter(e.target.value)}
                                >
                                    <option value="">Any Category</option>
                                    {CATEGORIES.map(cat => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="filter-input-wrapper">
                                <FiDollarSign />
                                <input
                                    type="number"
                                    placeholder="Max starting price"
                                    value={budgetFilter}
                                    onChange={(e) => setBudgetFilter(e.target.value)}
                                />
                            </div>
                        </div>
                        
                        {(searchName || locationFilter || categoryFilter || budgetFilter) && (
                            <button onClick={handleClearFilters} className="clear-filters-btn">
                                Clear Filters
                            </button>
                        )}
                    </div>
                )}

                {loading ? (
                    <div className="loading-spinner"></div>
                ) : displayProviders.length === 0 ? (
                    <div className="empty-specialists fade">
                        <h3>No specialists found</h3>
                        <p>No professionals match your search criteria. Try modifying your location or category filters.</p>
                        {showAll && <button onClick={handleClearFilters} className="reset-btn">Reset Filters</button>}
                    </div>
                ) : (
                    <div className="provider-grid">
                        {displayProviders.map(provider => (
                            <SpecialistCard
                                key={provider.id}
                                provider={provider}
                            />
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}

export default NearbySpecialists;