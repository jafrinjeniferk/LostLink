import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function MyClaims() {
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    const navigate = useNavigate();

    const [claims, setClaims] = useState([]);
    const [message, setMessage] = useState("Loading claims...");

    useEffect(() => {
        if (!user) {
            navigate("/login");
            return;
        }

        fetch("https://lostlink-backend-zltr.onrender.com/claims", {
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then(async response => {

                if (!response.ok) {
                    const data = await response.json();

                    throw new Error(
                        data.message || "Failed to load claims"
                    );
                }

                return response.json();
            })
            .then(data => {

                const myClaims = data.filter(
                    claim =>
                        Number(claim.user_id) === Number(user.id)
                );

                setClaims(myClaims);
                setMessage("");
            })
            .catch(error => {

                console.log(
                    "My Claims error:",
                    error.message
                );

                setMessage(
                    error.message || "Failed to load claims"
                );
            });

    }, [navigate, user?.id, token]);

    if (!user) {
        return null;
    }

    return (
        <div className="claims-page">

            <header className="dashboard-header">

                <div className="logo">
                    LostLink
                </div>

                <button
                    className="back-btn"
                    onClick={() => navigate("/dashboard")}
                >
                    ← Dashboard
                </button>

            </header>


            <main className="claims-content">

                <section className="claims-heading">

                    <p>Your Activity</p>

                    <h1>
                        My Claims
                    </h1>

                    <span>
                        Track the items you have claimed.
                    </span>

                </section>


                {message && (
                    <div className="loading-message">
                        {message}
                    </div>
                )}


                <div className="claims-list">

                    {claims.map(claim => (

                        <div
                            className="claim-card"
                            key={claim.id}
                        >

                            <div className="claim-main">

                                <div className="claim-icon">
                                    📋
                                </div>

                                <div className="claim-info">

                                    <h3>
                                        {claim.item_name}
                                    </h3>

                                    <p>
                                        {claim.message}
                                    </p>

                                    <small>
                                        Submitted: {claim.created_at}
                                    </small>

                                </div>

                            </div>


                            <span
                                className={`status-badge ${claim.status}`}
                            >
                                {claim.status}
                            </span>

                        </div>

                    ))}

                </div>


                {!message && claims.length === 0 && (

                    <div className="empty-items">

                        <div>
                            📋
                        </div>

                        <h3>
                            No claims yet
                        </h3>

                        <p>
                            You have not submitted any claims.
                        </p>

                        <button
                            className="view-item-btn"
                            onClick={() => navigate("/items")}
                        >
                            Browse Items
                        </button>

                    </div>

                )}

            </main>

        </div>
    );
}

export default MyClaims;