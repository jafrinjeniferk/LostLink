import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Register() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        phone: ""
    });

    const [message, setMessage] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage("");

        try {
            const response = await fetch(
                "https://lostlink-backend-zltr.onrender.com/auth/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(form)
                }
            );

            const data = await response.json();

            if (response.ok) {
                setMessage("Account created successfully!");

                setForm({
                    name: "",
                    email: "",
                    password: "",
                    phone: ""
                });

                setTimeout(() => {
                    navigate("/login");
                }, 1200);
            } else {
                setMessage(data.message || "Registration failed");
            }
        } catch (error) {
            setMessage("Server connection failed");
        }
    };

    return (
        <div className="register-page">

            <div className="register-card">

                <div className="register-logo">
                    LostLink
                </div>

                <div className="register-heading">
                    <span>Create your account</span>
                    <h1>Join LostLink</h1>
                    <p>
                        Create an account to report and recover
                        lost items on campus.
                    </p>
                </div>

                <form
                    className="register-form"
                    onSubmit={handleSubmit}
                >

                    <div className="register-field">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="name"
                            placeholder="Enter your name"
                            value={form.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="register-field">
                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="register-field">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Create a password"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="register-field">
                        <label>Phone Number</label>
                        <input
                            type="tel"
                            name="phone"
                            placeholder="Enter your phone number"
                            value={form.phone}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <button
                        className="register-submit"
                        type="submit"
                    >
                        Create Account
                    </button>

                </form>

                {message && (
                    <div className="register-message">
                        {message}
                    </div>
                )}

                <div className="register-login">
                    <span>Already have an account?</span>

                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                    >
                        Back to Login
                    </button>
                </div>

            </div>

        </div>
    );
}

export default Register;