const express = require("express");
const db = require("../config/db");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router = express.Router();


/*
    SUBMIT CLAIM
*/
router.post("/", (req, res) => {

    const {
        item_id,
        user_id,
        message,
        lost_location,
        lost_date,
        item_description,
        unique_details,
        ownership_reason
    } = req.body;

    // Check whether the item exists
    db.query(
        "SELECT * FROM items WHERE id = ?",
        [item_id],
        (itemErr, items) => {

            if (itemErr) {
                return res.status(500).json({
                    message: "Failed to check item"
                });
            }

            if (items.length === 0) {
                return res.status(404).json({
                    message: "Item not found"
                });
            }

            const item = items[0];

            // Only found items can be claimed
            if (item.type.toLowerCase() !== "found") {
                return res.status(400).json({
                    message: "Only found items can be claimed"
                });
            }

            // Only approved items can be claimed
            if (item.status !== "approved") {
                return res.status(400).json({
                    message: "This item is not available for claiming"
                });
            }

            // User cannot claim their own report
            if (Number(item.user_id) === Number(user_id)) {
                return res.status(400).json({
                    message: "You cannot claim your own item"
                });
            }

            // Check whether the same user already claimed this item
            db.query(
                `SELECT id, status
                 FROM claims
                 WHERE item_id = ? AND user_id = ?`,
                [item_id, user_id],
                (claimErr, existingClaims) => {

                    if (claimErr) {
                        return res.status(500).json({
                            message: "Failed to check existing claim"
                        });
                    }

                    // User can only submit one claim for an item
                    if (existingClaims.length > 0) {
                        return res.status(400).json({
                            message:
                                "You have already submitted a claim for this item"
                        });
                    }

                    const sql = `
                        INSERT INTO claims
                        (
                            item_id,
                            user_id,
                            message,
                            lost_location,
                            lost_date,
                            item_description,
                            unique_details,
                            ownership_reason
                        )
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    `;

                    db.query(
                        sql,
                        [
                            item_id,
                            user_id,
                            message,
                            lost_location,
                            lost_date,
                            item_description,
                            unique_details,
                            ownership_reason
                        ],
                        (err) => {

                            if (err) {
                                console.log("Claim error:", err);

                                return res.status(500).json({
                                    message: "Failed to submit claim"
                                });
                            }

                            res.status(201).json({
                                message:
                                    "Claim submitted successfully. The admin will review your details."
                            });
                        }
                    );
                }
            );
        }
    );
});


/*
    GET CLAIMS

    Admin:
    - Can see all claims
    - Can see private verification details

    Student:
    - Can see only their own claims
*/
router.get("/", authMiddleware, (req, res) => {

    let sql = `
        SELECT
            claims.id,
            claims.item_id,
            claims.user_id,
            claims.message,
            claims.lost_location,
            claims.lost_date,
            claims.item_description,
            claims.unique_details,
            claims.ownership_reason,
            claims.status,
            claims.created_at,

            items.name AS item_name,
            items.private_details AS private_details,

            users.name AS user_name

        FROM claims

        JOIN items
            ON claims.item_id = items.id

        JOIN users
            ON claims.user_id = users.id
    `;

    let values = [];

    /*
        Admin can see all claims
    */
    if (req.user.role === "admin") {

        sql += `
            ORDER BY claims.created_at DESC
        `;

    } else {

        /*
            Student can see only their own claims
        */
        sql += `
            WHERE claims.user_id = ?
            ORDER BY claims.created_at DESC
        `;

        values.push(req.user.id);
    }

    db.query(sql, values, (err, results) => {

        if (err) {
            console.log("Load claims error:", err);

            return res.status(500).json({
                message: "Failed to load claims"
            });
        }

        res.json(results);
    });
});


/*
    UPDATE CLAIM STATUS
*/
router.put("/:id/status", (req, res) => {

    const { id } = req.params;
    const { status } = req.body;

    db.query(
        "UPDATE claims SET status = ? WHERE id = ?",
        [status, id],
        (err) => {

            if (err) {
                return res.status(500).json({
                    message: "Failed to update claim status"
                });
            }

            /*
                If claim is approved:

                1. Mark claim as approved
                2. Mark item as claimed
                3. Reject other pending claims
            */
            if (status === "approved") {

                db.query(
                    `SELECT item_id
                     FROM claims
                     WHERE id = ?`,
                    [id],
                    (selectErr, results) => {

                        if (selectErr || results.length === 0) {
                            return res.json({
                                message: "Claim approved"
                            });
                        }

                        const itemId = results[0].item_id;

                        // Mark item as claimed
                        db.query(
                            "UPDATE items SET status = 'claimed' WHERE id = ?",
                            [itemId],
                            () => {

                                // Reject all other pending claims
                                // for the same item
                                db.query(
                                    `UPDATE claims
                                     SET status = 'rejected'
                                     WHERE item_id = ?
                                     AND id != ?
                                     AND status = 'pending'`,
                                    [itemId, id],
                                    () => {

                                        res.json({
                                            message:
                                                "Claim approved and item marked as claimed"
                                        });
                                    }
                                );
                            }
                        );
                    }
                );

                return;
            }

            res.json({
                message: "Claim status updated successfully"
            });
        }
    );
});


module.exports = router;