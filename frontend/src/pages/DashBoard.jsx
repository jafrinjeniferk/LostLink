import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Dashboard() {
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    const [lostItems, setLostItems] = useState(0);
    const [foundItems, setFoundItems] = useState(0);
    const [myClaims, setMyClaims] = useState(0);

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }

        Promise.all([
            fetch("https://lostlink-backend-zltr.onrender.com/items"),

            fetch("https://lostlink-backend-zltr.onrender.com/claims", {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
        ])
            .then(async ([itemsResponse, claimsResponse]) => {

                if (!itemsResponse.ok) {
                    throw new Error("Failed to load items");
                }

                if (!claimsResponse.ok) {
                    const errorData = await claimsResponse.json();

                    throw new Error(
                        errorData.message || "Failed to load claims"
                    );
                }

                const items = await itemsResponse.json();
                const claims = await claimsResponse.json();

                const lost = items.filter(
                    item =>
                        item.type &&
                        item.type.toLowerCase() === "lost"
                );

                const found = items.filter(
                    item =>
                        item.type &&
                        item.type.toLowerCase() === "found"
                );

                const userClaims = claims.filter(
                    claim =>
                        Number(claim.user_id) === Number(user.id)
                );

                setLostItems(lost.length);
                setFoundItems(found.length);
                setMyClaims(userClaims.length);
            })
            .catch(error => {
                console.log("Dashboard error:", error.message);
            });

    }, [navigate, user?.id, token]);

    const handleLogout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");

        navigate("/login");
    };

    if (!user) {
        return null;
    }

    return (
        <div className="dashboard-page">

            {/* Header */}
            <header className="dashboard-header">

                <div className="logo">
                    LostLink
                </div>

                <button
                    className="logout-btn"
                    onClick={handleLogout}
                >
                    Logout
                </button>

            </header>


            {/* Welcome Section */}
            <section className="welcome-section">

                <p className="welcome-small">
                    Welcome back
                </p>

                <h1>
                    Welcome, {user.name} 👋
                </h1>

                <p className="dashboard-subtitle">
                    Student Dashboard
                </p>

            </section>


            {/* Statistics */}
            <section className="stats-container">

                <div className="stat-card lost-card">

                    <div className="stat-icon">
                        🔍
                    </div>

                    <div>
                        <p>Lost Items</p>
                        <h2>{lostItems}</h2>
                    </div>

                </div>


                <div className="stat-card found-card">

                    <div className="stat-icon">
                        🎒
                    </div>

                    <div>
                        <p>Found Items</p>
                        <h2>{foundItems}</h2>
                    </div>

                </div>


                <div className="stat-card claims-card">

                    <div className="stat-icon">
                        📋
                    </div>

                    <div>
                        <p>My Claims</p>
                        <h2>{myClaims}</h2>
                    </div>

                </div>

            </section>


            {/* Quick Actions */}
            <section className="actions-section">

                <div className="section-heading">

                    <h2>
                        Quick Actions
                    </h2>

                    <p>
                        Manage your lost and found items easily.
                    </p>

                </div>


                <div className="actions-container">

                    <button
                        className="action-card"
                        onClick={() => navigate("/report-item")}
                    >

                        <span className="action-icon">
                            ➕
                        </span>

                        <span className="action-content">

                            <strong>
                                Report an Item
                            </strong>

                            <small>
                                Report a lost or found item
                            </small>

                        </span>

                        <span className="arrow">
                            →
                        </span>

                    </button>


                    <button
                        className="action-card"
                        onClick={() => navigate("/items")}
                    >

                        <span className="action-icon">
                            🔎
                        </span>

                        <span className="action-content">

                            <strong>
                                Browse Items
                            </strong>

                            <small>
                                Search lost and found items
                            </small>

                        </span>

                        <span className="arrow">
                            →
                        </span>

                    </button>


                    <button
                        className="action-card"
                        onClick={() => navigate("/my-claims")}
                    >

                        <span className="action-icon">
                            📌
                        </span>

                        <span className="action-content">

                            <strong>
                                My Claims
                            </strong>

                            <small>
                                Track your submitted claims
                            </small>

                        </span>

                        <span className="arrow">
                            →
                        </span>

                    </button>

                </div>

            </section>

        </div>
    );
}

export default Dashboard;