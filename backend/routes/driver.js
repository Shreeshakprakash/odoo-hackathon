const express = require("express");
const router = express.Router();
const db = require("../db");

// Get All Drivers
router.get("/", (req, res) => {

    const sql = "SELECT * FROM drivers ORDER BY driver_id DESC";

    db.query(sql, (err, result) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        res.json(result);

    });

});

// Add Driver
router.post("/", (req, res) => {

    const {
        name,
        license_number,
        license_category,
        license_expiry,
        contact_number,
        safety_score,
        status
    } = req.body;

    const sql = `
        INSERT INTO drivers
        (
            name,
            license_number,
            license_category,
            license_expiry,
            contact_number,
            safety_score,
            status
        )
        VALUES (?,?,?,?,?,?,?)
    `;

    db.query(
        sql,
        [
            name,
            license_number,
            license_category,
            license_expiry,
            contact_number,
            safety_score,
            status
        ],
        (err, result) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            res.json({
                success: true,
                message: "Driver Added Successfully"
            });

        }
    );

});

// Update Driver
router.put("/:id", (req, res) => {

    const id = req.params.id;

    const {
        name,
        license_number,
        license_category,
        license_expiry,
        contact_number,
        safety_score,
        status
    } = req.body;

    const sql = `
        UPDATE drivers
        SET
        name=?,
        license_number=?,
        license_category=?,
        license_expiry=?,
        contact_number=?,
        safety_score=?,
        status=?
        WHERE driver_id=?
    `;

    db.query(
        sql,
        [
            name,
            license_number,
            license_category,
            license_expiry,
            contact_number,
            safety_score,
            status,
            id
        ],
        (err) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            res.json({
                success: true,
                message: "Driver Updated"
            });

        }
    );

});

// Delete Driver
router.delete("/:id", (req, res) => {

    const id = req.params.id;

    db.query(
        "DELETE FROM drivers WHERE driver_id=?",
        [id],
        (err) => {

            if (err) {
                return res.status(500).json({
                    success: false,
                    message: err.message
                });
            }

            res.json({
                success: true,
                message: "Driver Deleted"
            });

        }
    );

});

module.exports = router;