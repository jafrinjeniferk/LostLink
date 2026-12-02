import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

function Items() {
    const [items, setItems] = useState([]);
    const [search, setSearch] = useState("");
    const [filter, setFilter] = useState("all");
    const [message, setMessage] = useState("Loading items...");
    const [selectedImage, setSelectedImage] = useState(null);

    const navigate = useNavigate();

    useEffect(() => {
        fetch("https://lostlink-backend-zltr.onrender.com/items")
            .then(response => response.json())
            .then(data => {
                setItems(data);
                setMessage("");
            })
            .catch(() => {
                setMessage("Failed to load items");
            });
    }, []);

    const filteredItems = items.filter(item => {
        const matchesSearch = item.name
            .toLowerCase()
            .includes(search.toLowerCase());

        const matchesFilter =
            filter === "all" ||
            item.type.toLowerCase() === filter;

        return matchesSearch && matchesFilter;
    });

    return (
        <div className="items-page">

            {/* HEADER */}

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


            {/* MAIN CONTENT */}

            <main className="items-content">

                {/* HEADING */}

                <section className="items-heading">

                    <p>
                        Lost & Found
                    </p>

                    <h1>
                        Browse Items
                    </h1>

                    <span>
                        Search for lost and found items on campus.
                    </span>

                </section>


                {/* SEARCH AND FILTER */}

                <div className="items-controls">

                    <input
                        className="search-input"
                        type="text"
                        placeholder="🔍 Search items..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />


                    <div className="filter-buttons">

                        <button
                            className={
                                filter === "all"
                                    ? "active-filter"
                                    : ""
                            }
                            onClick={() => setFilter("all")}
                        >
                            All
                        </button>


                        <button
                            className={
                                filter === "lost"
                                    ? "active-filter"
                                    : ""
                            }
                            onClick={() => setFilter("lost")}
                        >
                            Lost
                        </button>


                        <button
                            className={
                                filter === "found"
                                    ? "active-filter"
                                    : ""
                            }
                            onClick={() => setFilter("found")}
                        >
                            Found
                        </button>

                    </div>

                </div>


                {/* LOADING / ERROR MESSAGE */}

                {message && (
                    <div className="loading-message">
                        {message}
                    </div>
                )}


                {/* ITEMS */}

                <div className="items-grid">

                    {filteredItems.map(item => (

                        <div
                            className="item-card"
                            key={item.id}
                        >

                            {/* ITEM IMAGE */}

                            {item.image ? (

                                <div
                                    style={{
                                        width: "100%",
                                        height: "140px",
                                        overflow: "hidden",
                                        borderRadius: "10px",
                                        marginBottom: "12px",
                                        cursor: "pointer"
                                    }}
                                    onClick={() =>
                                        setSelectedImage(
                                            `https://lostlink-backend-zltr.onrender.com/uploads/${item.image}`
                                        )
                                    }
                                >

                                    <img
                                        src={`https://lostlink-backend-zltr.onrender.com/uploads/${item.image}`}
                                        alt={item.name}
                                        style={{
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                            display: "block"
                                        }}
                                    />

                                </div>

                            ) : (

                                <div
                                    className="no-image"
                                    style={{
                                        width: "100%",
                                        height: "140px",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        background: "#f1f1f1",
                                        borderRadius: "10px",
                                        marginBottom: "12px"
                                    }}
                                >
                                    📷 No image
                                </div>

                            )}


                            {/* TYPE AND STATUS */}

                            <div className="item-card-top">

                                <span
                                    className={
                                        item.type.toLowerCase() === "lost"
                                            ? "type-badge lost"
                                            : "type-badge found"
                                    }
                                >
                                    {item.type}
                                </span>


                                <span className="item-status">
                                    {item.status}
                                </span>

                            </div>


                            {/* ITEM NAME */}

                            <h3>
                                {item.name}
                            </h3>


                            {/* CATEGORY */}

                            <p className="item-category">
                                {item.category}
                            </p>


                            {/* ITEM INFORMATION */}

                            <div className="item-info">

                                <p>
                                    📍 {item.location}
                                </p>

                                <p>
                                    📅 {item.item_date}
                                </p>

                            </div>


                            {/* DESCRIPTION */}

                            <p className="item-description">
                                {item.description}
                            </p>


                            {/* DETAILS BUTTON */}

                            <button
                                className="view-item-btn"
                                onClick={() =>
                                    navigate(`/items/${item.id}`)
                                }
                            >
                                View Details →
                            </button>

                        </div>

                    ))}

                </div>


                {/* NO ITEMS */}

                {filteredItems.length === 0 && !message && (

                    <div className="empty-items">

                        <div>
                            🔎
                        </div>

                        <h3>
                            No items found
                        </h3>

                        <p>
                            Try a different search or filter.
                        </p>

                    </div>

                )}

            </main>


            {/* IMAGE POPUP */}

            {selectedImage && (

                <div
                    onClick={() => setSelectedImage(null)}
                    style={{
                        position: "fixed",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        background: "rgba(0, 0, 0, 0.8)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 9999,
                        padding: "30px",
                        cursor: "pointer"
                    }}
                >

                    <button
                        onClick={() => setSelectedImage(null)}
                        style={{
                            position: "absolute",
                            top: "20px",
                            right: "25px",
                            background: "white",
                            border: "none",
                            borderRadius: "50%",
                            width: "40px",
                            height: "40px",
                            fontSize: "22px",
                            cursor: "pointer"
                        }}
                    >
                        ×
                    </button>


                    <img
                        src={selectedImage}
                        alt="Enlarged item"
                        onClick={e => e.stopPropagation()}
                        style={{
                            maxWidth: "90%",
                            maxHeight: "85%",
                            objectFit: "contain",
                            borderRadius: "12px",
                            background: "white"
                        }}
                    />

                </div>

            )}

        </div>
    );
}

export default Items;