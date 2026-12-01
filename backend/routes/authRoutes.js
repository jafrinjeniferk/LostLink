const express = require("express");
const db = require("../config/db");
const bcrypt = require("bcrypt");

const {
    register,
    login
} = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

// Get all users
router.get("/users", (req, res) => {
    db.query(
        "SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC",
        (err, results) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to load users"
                });
            }

            res.json(results);
        }
    );
});

// Temporary admin password reset
router.put("/reset-admin", async (req, res) => {
    const password = "Test123";
    const hashedPassword = await bcrypt.hash(password, 10);

    db.query(
        "UPDATE users SET password = ?, role = 'admin' WHERE email = ?",
        [hashedPassword, "test@lostlink.com"],
        (err, result) => {
            if (err) {
                return res.status(500).json({
                    message: "Failed to reset admin"
                });
            }

            res.json({
                message: "Admin password reset successfully"
            });
        }
    );
});

module.exports = router;