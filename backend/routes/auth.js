const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { encrypt } = require('../utils/encryption');

// MUST match exactly what is in middleware/auth.js
const JWT_SECRET = 'pmsss_super_secret_key_2024'; 

router.post('/register', async (req, res) => {
    const { 
        // Personal
        name, email, password, dob, gender, aadhaar, phone, address, category,
        // Parent
        parent_name, service_number, rank, branch, status, ppo_number,
        // Education
        course_name, course_type, college_name, college_address, year_of_study, previous_marks,
        // Bank
        bank_name, account_number, ifsc_code, branch_name
    } = req.body;

    // 1. Validations
    if (!name || !email || !password) {
        return res.status(400).json({ error: "Core fields missing" });
    }
    if (!/^\d{12}$/.test(aadhaar)) {
        return res.status(400).json({ error: "Invalid Aadhaar (12 digits required)" });
    }
    
    // FIX: Ensure marks is a number
    const marks = parseFloat(previous_marks);
    if (isNaN(marks) || marks < 60) {
        return res.status(400).json({ error: "Eligibility Failed: Minimum 60% marks required." });
    }

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Encrypt Sensitive Data
        const encAadhaar = JSON.stringify(encrypt(aadhaar));
        const encAccount = JSON.stringify(encrypt(account_number));
        const encPpo = JSON.stringify(encrypt(ppo_number));

        // 2. Start Transaction
        db.beginTransaction(err => {
            if (err) return res.status(500).json({ error: "DB Transaction Error" });

            // 3. Insert into Users
            const userSql = `INSERT INTO users (name, email, password, dob, gender, aadhaar, phone, address, category, role) 
                             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'student')`;
            
            db.query(userSql, [name, email, hashedPassword, dob, gender, encAadhaar, phone, address, category], (err, result) => {
                if (err) {
                    if (err.code === 'ER_DUP_ENTRY') {
                        return db.rollback(() => res.status(400).json({ error: "Email already registered" }));
                    }
                    return db.rollback(() => res.status(500).json({ error: "DB Error on Users: " + err.message }));
                }
                
                const userId = result.insertId;

                // 4. Insert Parent Details
                const parentSql = `INSERT INTO parent_details (user_id, parent_name, service_number, service_rank, branch, status, ppo_number) 
                                   VALUES (?, ?, ?, ?, ?, ?, ?)`;
                db.query(parentSql, [userId, parent_name, service_number, rank, branch, status, encPpo], (err) => {
                    if (err) return db.rollback(() => res.status(500).json({ error: "Error saving Parent Details: " + err.message }));

                    // 5. Insert Education Details
                    const eduSql = `INSERT INTO education_details (user_id, course_name, course_type, college_name, college_address, year_of_study, previous_marks) 
                                    VALUES (?, ?, ?, ?, ?, ?, ?)`;
                    db.query(eduSql, [userId, course_name, course_type, college_name, college_address, year_of_study, marks], (err) => {
                        if (err) return db.rollback(() => res.status(500).json({ error: "Error saving Education Details: " + err.message }));

                        // 6. Insert Bank Details
                        const bankSql = `INSERT INTO bank_details (user_id, bank_name, account_number, ifsc_code, branch_name) 
                                         VALUES (?, ?, ?, ?, ?)`;
                        db.query(bankSql, [userId, bank_name, encAccount, ifsc_code, branch_name], (err) => {
                            if (err) return db.rollback(() => res.status(500).json({ error: "Error saving Bank Details: " + err.message }));

                            // 7. Create Initial Application Record
                            const appSql = `INSERT INTO applications (user_id, status, institute_verification, ministry_verification) VALUES (?, 'Pending', 'Pending', 'Pending')`;
                            db.query(appSql, [userId], (err) => {
                                if (err) return db.rollback(() => res.status(500).json({ error: "Error creating Application: " + err.message }));

                                // 8. Commit Transaction
                                db.commit(err => {
                                    if (err) return db.rollback(() => res.status(500).json({ error: "Commit Failed" }));
                                    res.json({ message: "Registration Successful!" });
                                });
                            });
                        });
                    });
                });
            });
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server Error" });
    }
});

router.post('/login', (req, res) => {
    const { email, password } = req.body;
    db.query("SELECT * FROM users WHERE email = ?", [email], async (err, results) => {
        if (err) return res.status(500).json({ error: "DB Error" });
        if (results.length === 0) return res.status(400).json({ error: "User not found" });
        
        const user = results[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid Password" });

        // Generate Token
        const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '8h' });
        
        res.json({ 
            token, 
            user: { id: user.id, name: user.name, role: user.role } 
        });
    });
});

module.exports = router;