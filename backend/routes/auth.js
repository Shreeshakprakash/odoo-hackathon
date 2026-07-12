const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/login', (req, res) => {

    const { email, password } = req.body;

    const sql =
        "SELECT * FROM users WHERE email = ? AND password = ?";

    db.query(sql, [email, password], (err, result) => {

        if (err) {
            return res.status(500).json({
                success: false,
                message: err.message
            });
        }

        if (result.length > 0) {

            res.json({
                success: true,
                user: result[0]
            });

        } else {

            res.json({
                success: false,
                message: "Invalid Email or Password"
            });

        }

    });

});

module.exports = router;