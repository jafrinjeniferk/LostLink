const express = require("express");
const db = require("../config/db");
const multer = require("multer");
const path = require("path");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();


/* IMAGE UPLOAD SETTINGS */

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },

    filename: (req, file, cb) => {

        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 100000) +
            path.extname(file.originalname);

        cb(null, uniqueName);
    }
});


const upload = multer({
    storage: storage,

    fileFilter: (req, file, cb) => {

        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"));
        }
    }
});


/*
    PUBLIC ITEMS
    Private verification details are NOT returned.
*/
router.get("/", (req, res) => {

    const sql = `
        SELECT
            id,
            user_id,
            type,
            name,
            category,
            description,
            location,
            item_date,
            image,
            status,
            created_at
        FROM items
        ORDER BY created_at DESC
    `;

    db.query(sql, (err, results) => {

        if (err) {
            console.log("Load items error:", err);

            return res.status(500).json({
                message: "Failed to load items"
            });
        }

        res.json(results);
    });
});


/*
    ADMIN ITEMS
    Includes private verification details.
*/
router.get(
    "/admin",
    authMiddleware,
    adminMiddleware,
    (req, res) => {

        db.query(
            "SELECT * FROM items ORDER BY created_at DESC",
            (err, results) => {

                if (err) {
                    console.log("Load admin items error:", err);

                    return res.status(500).json({
                        message: "Failed to load admin items"
                    });
                }

                res.json(results);
            }
        );
    }
);


/*
    SINGLE ITEM
    Private details are NOT returned.
*/
router.get("/:id", (req, res) => {

    const { id } = req.params;

    const sql = `
        SELECT
            id,
            user_id,
            type,
            name,
            category,
            description,
            location,
            item_date,
            image,
            status,
            created_at
        FROM items
        WHERE id = ?
    `;

    db.query(sql, [id], (err, results) => {

        if (err) {
            return res.status(500).json({
                message: "Failed to load item"
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        res.json(results[0]);
    });
});


/*
    REPORT ITEM
    Student must be logged in.
*/
router.post(
    "/",
    authMiddleware,
    upload.single("image"),
    (req, res) => {

        const {
            type,
            name,
            category,
            description,
            location,
            item_date,
            private_details
        } = req.body;

        const image = req.file
            ? req.file.filename
            : null;


        /*
            Found items should have
            private verification details.
        */
        if (
            type.toLowerCase() === "found" &&
            (!private_details || private_details.trim() === "")
        ) {

            return res.status(400).json({
                message:
                    "Private verification details are required for found items"
            });
        }


        const sql = `
            INSERT INTO items
            (
                user_id,
                type,
                name,
                category,
                description,
                location,
                item_date,
                image,
                private_details
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;


        db.query(
            sql,
            [
                req.user.id,
                type,
                name,
                category,
                description,
                location,
                item_date,
                image,
                private_details
            ],
            (err, result) => {

                if (err) {
                    console.log("Report item error:", err);

                    return res.status(500).json({
                        message: "Failed to report item"
                    });
                }

                res.status(201).json({
                    message: "Item reported successfully"
                });
            }
        );
    }
);


/*
    UPDATE ITEM STATUS
    Admin only.
*/
router.put(
    "/:id/status",
    authMiddleware,
    adminMiddleware,
    (req, res) => {

        const { id } = req.params;
        const { status } = req.body;

        db.query(
            "UPDATE items SET status = ? WHERE id = ?",
            [status, id],
            (err, result) => {

                if (err) {
                    return res.status(500).json({
                        message: "Failed to update item status"
                    });
                }

                res.json({
                    message: "Item status updated successfully"
                });
            }
        );
    }
);


module.exports = router;