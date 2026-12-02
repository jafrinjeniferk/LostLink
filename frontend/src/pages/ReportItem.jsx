import { useState } from "react";
import { useNavigate } from "react-router-dom";

function ReportItem() {

    const navigate = useNavigate();

    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    const [form, setForm] = useState({
        type: "lost",
        name: "",
        category: "",
        description: "",
        location: "",
        item_date: "",
        private_details: ""
    });

    const [image, setImage] = useState(null);
    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            const formData = new FormData();

            formData.append("type", form.type);
            formData.append("name", form.name);
            formData.append("category", form.category);
            formData.append("description", form.description);
            formData.append("location", form.location);
            formData.append("item_date", form.item_date);
            formData.append("private_details", form.private_details);

            if (image) {
                formData.append("image", image);
            }

            const response = await fetch(
                "https://lostlink-backend-zltr.onrender.com/items",
                {
                    method: "POST",

                    headers: {
                        Authorization: `Bearer ${token}`
                    },

                    body: formData
                }
            );

            const data = await response.json();

            setMessage(data.message);

            if (response.ok) {

                setForm({
                    type: "lost",
                    name: "",
                    category: "",
                    description: "",
                    location: "",
                    item_date: "",
                    private_details: ""
                });

                setImage(null);
            }

        } catch (error) {

            console.log("Report item error:", error);

            setMessage("Server connection failed");
        }
    };

    return (
        <div className="report-page">

            <div className="report-header">

                <div>
                    <h1>Report an Item</h1>

                    <p>
                        Report a lost or found item on LostLink.
                    </p>
                </div>

                <button
                    className="back-dashboard-btn"
                    onClick={() => navigate("/dashboard")}
                >
                    ← Back to Dashboard
                </button>

            </div>

            <form
                className="report-form"
                onSubmit={handleSubmit}
            >

                <label>
                    Item Type
                </label>

                <select
                    name="type"
                    value={form.type}
                    onChange={handleChange}
                >
                    <option value="lost">
                        Lost Item
                    </option>

                    <option value="found">
                        Found Item
                    </option>
                </select>


                <label>
                    Item Name
                </label>

                <input
                    name="name"
                    placeholder="Example: Black Wallet"
                    value={form.name}
                    onChange={handleChange}
                    required
                />


                <label>
                    Category
                </label>

                <input
                    name="category"
                    placeholder="Example: Accessories"
                    value={form.category}
                    onChange={handleChange}
                    required
                />


                <label>
                    Public Description
                </label>

                <textarea
                    name="description"
                    placeholder="Give a basic description that other students can see."
                    value={form.description}
                    onChange={handleChange}
                />


                <label>
                    Lost / Found Location
                </label>

                <input
                    name="location"
                    placeholder="Example: Library"
                    value={form.location}
                    onChange={handleChange}
                    required
                />


                <label>
                    Lost / Found Date
                </label>

                <input
                    type="date"
                    name="item_date"
                    value={form.item_date}
                    onChange={handleChange}
                    required
                />


                {/* IMAGE UPLOAD */}

                <label>
                    Item Photo
                </label>

                <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setImage(e.target.files[0])}
                />

                <p>
                    Upload a clear photo of the lost or found item.
                </p>


                <div className="private-details-box">

                    <h3>
                        🔒 Private Verification Details
                    </h3>

                    <p>
                        Do not include these details in the
                        public description. Only the administrator
                        will use them to verify ownership claims.
                    </p>

                    <label>
                        Private identifying details
                    </label>

                    <textarea
                        name="private_details"
                        placeholder="Example: Small tear inside the wallet, initials written inside, two old receipts, etc."
                        value={form.private_details}
                        onChange={handleChange}
                    />

                </div>


                <button
                    type="submit"
                    className="submit-report-btn"
                >
                    Submit Report
                </button>

            </form>


            {message && (
                <p className="report-message">
                    {message}
                </p>
            )}

        </div>
    );
}

export default ReportItem;