import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

function ItemDetails() {

    const { id } = useParams();
    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));

    const [item, setItem] = useState(null);
    const [message, setMessage] = useState("Loading item...");

    const [showClaimForm, setShowClaimForm] = useState(false);
    const [claimMessage, setClaimMessage] = useState("");

    const [existingClaim, setExistingClaim] = useState(null);

    const [claimForm, setClaimForm] = useState({
        lost_location: "",
        lost_date: "",
        item_description: "",
        unique_details: "",
        ownership_reason: ""
    });


    /*
        LOAD ITEM AND CHECK EXISTING CLAIM
    */
    useEffect(() => {

        if (!user) {
            navigate("/login");
            return;
        }

        const loadData = async () => {

            try {

                const itemResponse = await fetch(
                    `https://lostlink-backend-zltr.onrender.com/items/${id}`
                );

                const itemData = await itemResponse.json();

                if (!itemResponse.ok) {
                    setMessage(
                        itemData.message || "Failed to load item"
                    );
                    return;
                }

                setItem(itemData);
                setMessage("");


                /*
                    Load all claims and find
                    this user's claim for this item
                */
                const claimsResponse = await fetch(
                    "https://lostlink-backend-zltr.onrender.com/claims"
                );

                const claimsData = await claimsResponse.json();

                if (claimsResponse.ok && Array.isArray(claimsData)) {

                    const userClaim = claimsData.find(
                        claim =>
                            Number(claim.item_id) === Number(id) &&
                            Number(claim.user_id) === Number(user.id)
                    );

                    if (userClaim) {
                        setExistingClaim(userClaim);
                    }
                }

            } catch (error) {

                console.log(error);

                setMessage(
                    "Failed to connect to the server"
                );
            }
        };

        loadData();

    }, [id, navigate]);


    /*
        HANDLE CLAIM FORM
    */
    const handleClaimChange = (e) => {

        setClaimForm({
            ...claimForm,
            [e.target.name]: e.target.value
        });

    };


    /*
        SUBMIT CLAIM
    */
    const handleClaimSubmit = async (e) => {

        e.preventDefault();

        setClaimMessage("");

        try {

            const response = await fetch(
                "https://lostlink-backend-zltr.onrender.com/claims",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        item_id: id,
                        user_id: user.id,
                        message: claimForm.ownership_reason,
                        ...claimForm
                    })
                }
            );

            const data = await response.json();


            if (response.ok) {

                setClaimMessage(
                    "Claim submitted successfully. The admin will review your details."
                );

                /*
                    Immediately show the claim status
                    instead of the Claim button.
                */
                setExistingClaim({
                    item_id: Number(id),
                    user_id: Number(user.id),
                    status: "pending"
                });

                setShowClaimForm(false);

                setClaimForm({
                    lost_location: "",
                    lost_date: "",
                    item_description: "",
                    unique_details: "",
                    ownership_reason: ""
                });

            } else {

                setClaimMessage(
                    data.message || "Failed to submit claim"
                );
            }

        } catch (error) {

            setClaimMessage(
                "Server connection failed"
            );
        }
    };


    /*
        LOADING
    */
    if (!user) {
        return null;
    }


    if (message) {

        return (
            <div className="item-details-page">

                <div className="loading-message">
                    {message}
                </div>

            </div>
        );
    }


    if (!item) {

        return (
            <div className="item-details-page">

                <div className="empty-items">

                    <h3>
                        Item not found
                    </h3>

                    <button
                        className="view-item-btn"
                        onClick={() => navigate("/items")}
                    >
                        ← Back to Items
                    </button>

                </div>

            </div>
        );
    }


    const isMyItem =
        Number(item.user_id) === Number(user.id);


    const canClaim =
        item.type.toLowerCase() === "found" &&
        !isMyItem &&
        item.status === "approved" &&
        !existingClaim;


    return (

        <div className="item-details-page">

            <button
                className="back-items-btn"
                onClick={() => navigate("/items")}
            >
                ← Back to Items
            </button>


            <div className="item-details-card">

                <div className="item-details-header">

                    <div>

                        <span className="item-type-badge">
                            {item.type}
                        </span>

                        <h1>
                            {item.name}
                        </h1>

                    </div>

                    <span
                        className={`status-badge ${item.status}`}
                    >
                        {item.status}
                    </span>

                </div>


                <div className="item-details-grid">

                    <div>
                        <strong>Category</strong>
                        <p>
                            {item.category || "Not provided"}
                        </p>
                    </div>


                    <div>
                        <strong>Location</strong>
                        <p>
                            {item.location || "Not provided"}
                        </p>
                    </div>


                    <div>
                        <strong>Date</strong>
                        <p>
                            {item.item_date
                                ? new Date(
                                    item.item_date
                                ).toLocaleDateString()
                                : "Not provided"}
                        </p>
                    </div>


                    <div>
                        <strong>Description</strong>
                        <p>
                            {item.description ||
                                "No description provided"}
                        </p>
                    </div>

                </div>


                {/* CLAIM STATUS */}

                {existingClaim && (

                    <div className="claim-message">

                        <strong>
                            Claim Submitted ✓
                        </strong>

                        <p>
                            Your claim is currently being
                            reviewed by the administrator.
                        </p>

                        <p>
                            Status:{" "}
                            <strong>
                                {existingClaim.status}
                            </strong>
                        </p>

                    </div>

                )}


                {/* CLAIM BUTTON */}

                {canClaim && (

                    <div className="claim-section">

                        <button
                            className="claim-item-btn"
                            onClick={() =>
                                setShowClaimForm(true)
                            }
                        >
                            Claim Item
                        </button>

                    </div>

                )}


                {/* CLAIM FORM */}

                {showClaimForm && !existingClaim && (

                    <div className="claim-form-section">

                        <h3>
                            Verify Your Ownership
                        </h3>

                        <p>
                            Provide information that can help
                            the administrator verify that this
                            item belongs to you.
                        </p>


                        <form
                            className="claim-form"
                            onSubmit={handleClaimSubmit}
                        >

                            <div className="claim-field">

                                <label>
                                    Where did you lose it?
                                </label>

                                <input
                                    type="text"
                                    name="lost_location"
                                    value={
                                        claimForm.lost_location
                                    }
                                    onChange={
                                        handleClaimChange
                                    }
                                    required
                                />

                            </div>


                            <div className="claim-field">

                                <label>
                                    When did you lose it?
                                </label>

                                <input
                                    type="date"
                                    name="lost_date"
                                    value={
                                        claimForm.lost_date
                                    }
                                    onChange={
                                        handleClaimChange
                                    }
                                    required
                                />

                            </div>


                            <div className="claim-field">

                                <label>
                                    Describe the item in your own words
                                </label>

                                <textarea
                                    name="item_description"
                                    value={
                                        claimForm.item_description
                                    }
                                    onChange={
                                        handleClaimChange
                                    }
                                    required
                                />

                            </div>


                            <div className="claim-field">

                                <label>
                                    Unique identifying details
                                </label>

                                <textarea
                                    name="unique_details"
                                    value={
                                        claimForm.unique_details
                                    }
                                    onChange={
                                        handleClaimChange
                                    }
                                    required
                                />

                            </div>


                            <div className="claim-field">

                                <label>
                                    Why do you believe this item belongs to you?
                                </label>

                                <textarea
                                    name="ownership_reason"
                                    value={
                                        claimForm.ownership_reason
                                    }
                                    onChange={
                                        handleClaimChange
                                    }
                                    required
                                />

                            </div>


                            <div className="claim-form-actions">

                                <button
                                    type="button"
                                    className="cancel-claim-btn"
                                    onClick={() => {
                                        setShowClaimForm(false);
                                        setClaimMessage("");
                                    }}
                                >
                                    Cancel
                                </button>


                                <button
                                    type="submit"
                                    className="claim-submit-btn"
                                >
                                    Submit Claim
                                </button>

                            </div>

                        </form>

                    </div>

                )}


                {/* CLAIM MESSAGE */}

                {claimMessage && !existingClaim && (

                    <p className="claim-message">
                        {claimMessage}
                    </p>

                )}

            </div>

        </div>
    );
}


export default ItemDetails;