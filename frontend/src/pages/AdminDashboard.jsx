import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    const [items, setItems] = useState([]);
    const [claims, setClaims] = useState([]);
    const [users, setUsers] = useState([]);
    const [activeSection, setActiveSection] = useState("dashboard");

    const loadData = () => {
        Promise.all([
            fetch("https://lostlink-backend-zltr.onrender.com/items/admin", {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => res.json()),

            fetch("https://lostlink-backend-zltr.onrender.com/claims", {
                headers: { Authorization: `Bearer ${token}` }
            }).then(res => res.json())
        ])
            .then(([itemsData, claimsData]) => {
                setItems(itemsData);
                setClaims(claimsData);
            })
            .catch(() => console.log("Failed to load admin data"));

        fetch("https://lostlink-backend-zltr.onrender.com/auth/users")
            .then(res => res.json())
            .then(data => setUsers(data))
            .catch(() => console.log("Failed to load users"));
    };

    useEffect(() => {
        if (!user || user.role !== "admin") {
            navigate("/login");
            return;
        }

        loadData();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        navigate("/login");
    };

    const goToSection = (section) => {
        setActiveSection(section);

        const target = document.getElementById(`admin-${section}`);

        if (target) {
            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
    };

    const updateItemStatus = async (id, status) => {
        const response = await fetch(
            `https://lostlink-backend-zltr.onrender.com/items/${id}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        if (response.ok) loadData();
    };

    const updateClaimStatus = async (id, status) => {
        const response = await fetch(
            `https://lostlink-backend-zltr.onrender.com/claims/${id}/status`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        if (response.ok) loadData();
    };

    const pendingItems = items.filter(item => item.status === "pending");
    const pendingClaims = claims.filter(claim => claim.status === "pending");

    if (!user || user.role !== "admin") return null;

    return (
        <div className="admin-page">

            {/* Header */}
            <header className="dashboard-header">
                <div className="logo">
                    <span className="logo-icon">🔎</span>
                    LostLink
                </div>

                <button className="logout-btn" onClick={handleLogout}>
                    Logout ↗
                </button>
            </header>

            {/* Navigation */}
            <nav className="admin-nav">
                {[
                    { id: "dashboard", label: "Dashboard", icon: "📊" },
                    { id: "reports", label: "Reports", icon: "📦" },
                    { id: "claims", label: "Claims", icon: "🤝" },
                    { id: "users", label: "Users", icon: "👥" }
                ].map(nav => (
                    <button
                        key={nav.id}
                        className={`admin-nav-btn ${
                            activeSection === nav.id ? "active" : ""
                        }`}
                        onClick={() => goToSection(nav.id)}
                    >
                        <span>{nav.icon}</span>
                        {nav.label}
                    </button>
                ))}
            </nav>

            <main className="admin-content">

                {/* Dashboard overview */}
                <section id="admin-dashboard" className="admin-overview">

                    <section className="admin-welcome">
                        <div>
                            <p>WELCOME BACK</p>
                            <h1>Welcome, Admin 👋</h1>
                            <span>Manage your LostLink community</span>
                        </div>
                    </section>

                    {/* Statistics */}
                    <section className="admin-stats">

                        <div className="admin-stat-card">
                            <span className="admin-stat-icon">📦</span>
                            <div>
                                <p>Total Items</p>
                                <h2>{items.length}</h2>
                            </div>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-icon">⏳</span>
                            <div>
                                <p>Pending Reports</p>
                                <h2>{pendingItems.length}</h2>
                            </div>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-icon">📋</span>
                            <div>
                                <p>Total Claims</p>
                                <h2>{claims.length}</h2>
                            </div>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-icon">🔔</span>
                            <div>
                                <p>Pending Claims</p>
                                <h2>{pendingClaims.length}</h2>
                            </div>
                        </div>

                        <div className="admin-stat-card">
                            <span className="admin-stat-icon">👥</span>
                            <div>
                                <p>Total Users</p>
                                <h2>{users.length}</h2>
                            </div>
                        </div>

                    </section>
                </section>

                {/* Reports */}
                <section
                    id="admin-reports"
                    className="admin-section reports-section"
                >

                    <div className="admin-section-title report-title">
                        <div>
                            <div className="section-label report-label">
                                ITEM MANAGEMENT
                            </div>
                            <h2>📋 Manage Reports</h2>
                            <p>
                                Review and manage reported lost and found items.
                            </p>
                        </div>

                        <div className="section-count report-count">
                            {items.length} Reports
                        </div>
                    </div>

                    <div className="admin-list">

                        {items.length === 0 && (
                            <div className="empty-card">
                                <div className="empty-icon">📦</div>
                                <h3>No reports available</h3>
                                <p>
                                    There are currently no lost or found item reports.
                                </p>
                            </div>
                        )}

                        {items.map(item => (
                            <div className="admin-item-card report-card" key={item.id}>

                                <div className="report-card-main">
                                    <div className="report-icon">
                                        {item.type === "lost" ? "🔍" : "📦"}
                                    </div>

                                    <div className="admin-item-info">
                                        <h3>{item.name}</h3>

                                        <div className="item-details">
                                            <span>Type: {item.type}</span>
                                            <span>Location: {item.location}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="report-card-side">
                                    <span className={`status-badge ${item.status}`}>
                                        {item.status}
                                    </span>

                                    {item.status === "pending" && (
                                        <div className="admin-actions">
                                            <button
                                                className="approve-btn"
                                                onClick={() =>
                                                    updateItemStatus(item.id, "approved")
                                                }
                                            >
                                                ✓ Approve
                                            </button>

                                            <button
                                                className="reject-btn"
                                                onClick={() =>
                                                    updateItemStatus(item.id, "rejected")
                                                }
                                            >
                                                ✕ Reject
                                            </button>
                                        </div>
                                    )}
                                </div>

                            </div>
                        ))}
                    </div>
                </section>

                {/* Claims */}
                <section
                    id="admin-claims"
                    className="admin-section claims-section"
                >

                    <div className="admin-section-title claim-title">
                        <div>
                            <div className="section-label claim-label">
                                CLAIM VERIFICATION
                            </div>
                            <h2>🤝 Manage Claims</h2>
                            <p>
                                Compare claimant information with private item details.
                            </p>
                        </div>

                        <div className="section-count claim-count">
                            {claims.length} Claims
                        </div>
                    </div>

                    <div className="admin-list">

                        {claims.length === 0 && (
                            <div className="empty-card">
                                <div className="empty-icon">🤝</div>
                                <h3>No claims available</h3>
                                <p>No students have submitted any claims yet.</p>
                            </div>
                        )}

                        {claims.map(claim => {
                            const foundItem = items.find(
                                item => Number(item.id) === Number(claim.item_id)
                            );

                            return (
                                <div className="admin-item-card claim-card" key={claim.id}>

                                    <div className="claim-card-main">
                                        <div className="claim-icon">🤝</div>

                                        <div className="admin-item-info">
                                            <h3>{claim.item_name}</h3>

                                            <div className="claim-details">
                                                <span>
                                                    <strong>Claimed by:</strong>{" "}
                                                    {claim.user_name}
                                                </span>

                                                {foundItem && (
                                                    <>
                                                        <div className="claim-subheading">
                                                            📦 Found Item Information
                                                        </div>

                                                        <span>
                                                            <strong>Item Name:</strong>{" "}
                                                            {foundItem.name}
                                                        </span>

                                                        <span>
                                                            <strong>Category:</strong>{" "}
                                                            {foundItem.category || "Not provided"}
                                                        </span>

                                                        <span>
                                                            <strong>Description:</strong>{" "}
                                                            {foundItem.description || "Not provided"}
                                                        </span>

                                                        <span>
                                                            <strong>Found Location:</strong>{" "}
                                                            {foundItem.location || "Not provided"}
                                                        </span>

                                                        <span>
                                                            <strong>Found Date:</strong>{" "}
                                                            {foundItem.item_date || "Not provided"}
                                                        </span>

                                                        <div className="private-admin-detail">
                                                            <strong>
                                                                🔒 Private Verification Details:
                                                            </strong>
                                                            <span>
                                                                {claim.private_details || "Not provided"}
                                                            </span>
                                                        </div>
                                                    </>
                                                )}

                                                <div className="claim-subheading">
                                                    👤 Claimant Information
                                                </div>

                                                <span>
                                                    <strong>Lost Location:</strong>{" "}
                                                    {claim.lost_location || "Not provided"}
                                                </span>

                                                <span>
                                                    <strong>Lost Date:</strong>{" "}
                                                    {claim.lost_date || "Not provided"}
                                                </span>

                                                <span>
                                                    <strong>Item Description:</strong>{" "}
                                                    {claim.item_description || "Not provided"}
                                                </span>

                                                <span>
                                                    <strong>Unique Details:</strong>{" "}
                                                    {claim.unique_details || "Not provided"}
                                                </span>

                                                <span>
                                                    <strong>Ownership Reason:</strong>{" "}
                                                    {claim.ownership_reason || "Not provided"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="claim-card-side">
                                        <span className={`status-badge ${claim.status}`}>
                                            {claim.status}
                                        </span>

                                        {claim.status === "pending" && (
                                            <div className="admin-actions">
                                                <button
                                                    className="approve-btn"
                                                    onClick={() =>
                                                        updateClaimStatus(claim.id, "approved")
                                                    }
                                                >
                                                    ✓ Approve Claim
                                                </button>

                                                <button
                                                    className="reject-btn"
                                                    onClick={() =>
                                                        updateClaimStatus(claim.id, "rejected")
                                                    }
                                                >
                                                    ✕ Reject Claim
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>

                {/* Users */}
                <section
                    id="admin-users"
                    className="admin-user-summary"
                >
                    <div className="user-summary-left">
                        <span className="user-summary-icon">👥</span>

                        <div>
                            <h3>Registered Users</h3>
                            <p>Students currently registered on LostLink.</p>
                        </div>
                    </div>

                    <strong>{users.length}</strong>
                </section>

            </main>

        </div>
    );
}

export default AdminDashboard;