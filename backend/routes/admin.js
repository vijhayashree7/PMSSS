const express = require('express');
const router = express.Router();
const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

// Middleware: Ensure user is Admin
const adminCheck = (req, res, next) => {
    if (req.user.role !== 'admin') return res.status(403).json({ message: "Admin Access Only" });
    next();
};

// 1. Get All Applications (With Search & Pagination)
router.get('/applications', authenticateToken, adminCheck, (req, res) => {
    const search = req.query.search || '';
    const page = parseInt(req.query.page) || 1;
    const limit = 50; // Limit to 50 records per page
    const offset = (page - 1) * limit;

    // Search by Name or Email
    const searchTerm = `%${search}%`;
    
    const sql = `SELECT a.*, u.name as student_name, u.email 
                 FROM applications a 
                 JOIN users u ON a.user_id = u.id 
                 WHERE u.name LIKE ? OR u.email LIKE ? OR a.id = ?
                 ORDER BY a.applied_at DESC
                 LIMIT ? OFFSET ?`;
    
    db.query(sql, [searchTerm, searchTerm, search, limit, offset], (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.json(result);
    });
});

// 2. Get Documents for a Specific Application
// Note: We fetch by user_id because documents are linked to users in your upload logic
router.get('/documents/:appId', authenticateToken, adminCheck, (req, res) => {
    // First get the user_id for this application
    db.query("SELECT user_id FROM applications WHERE id = ?", [req.params.appId], (err, appRes) => {
        if(err || appRes.length === 0) return res.status(404).json({ error: "App not found" });
        
        const userId = appRes[0].user_id;
        // Fetch documents using user_id
        const sql = "SELECT id, doc_type, file_path, status FROM documents WHERE user_id = ?";
        db.query(sql, [userId], (err2, result) => {
            if (err2) return res.status(500).json({ error: err2 });
            res.json(result);
        });
    });
});

// 3. Verify Institute (Added Remarks)
router.put('/verify-institute', authenticateToken, adminCheck, (req, res) => {
    const { appId, status, remarks } = req.body;
    
    // Update Application Status and Remarks
    const sql = "UPDATE applications SET institute_verification = ?, remarks = ? WHERE id = ?";
    db.query(sql, [status, remarks || null, appId], (err) => {
        if (err) return res.status(500).json({ error: err });
        
        // Log Action for Security Audit
        db.query("INSERT INTO audit_logs (action_type, performed_by, target_app) VALUES (?, ?, ?)", 
        ['INST_VERIFY', req.user.id, appId]);

        // Send Notification to Student
        db.query("SELECT user_id FROM applications WHERE id = ?", [appId], (e, r) => {
            if(r.length > 0) {
                const msg = status === 'Rejected' 
                    ? `Application Rejected by Institute. Reason: ${remarks}` 
                    : `Application Verified by Institute.`;
                db.query("INSERT INTO notifications (user_id, message) VALUES (?, ?)", [r[0].user_id, msg]);
            }
        });
        
        res.json({ message: "Institute Status Updated" });
    });
});

// 4. Verify Ministry (Added Remarks)
router.put('/verify-ministry', authenticateToken, adminCheck, (req, res) => {
    const { appId, status, remarks } = req.body;

    // Validation: Can only verify if Institute is verified
    db.query("SELECT institute_verification FROM applications WHERE id = ?", [appId], (err, result) => {
        if(err || result.length === 0) return res.status(400).json({ error: "Application not found" });
        if(result[0].institute_verification !== 'Verified') {
            return res.status(400).json({ error: "Institute verification is pending." });
        }

        const sql = "UPDATE applications SET ministry_verification = ?, remarks = ? WHERE id = ?";
        db.query(sql, [status, remarks || null, appId], (err) => {
            if (err) return res.status(500).json({ error: err });
            
            // Log Action
            db.query("INSERT INTO audit_logs (action_type, performed_by, target_app) VALUES (?, ?, ?)", 
            ['MIN_VERIFY', req.user.id, appId]);

            // Notification
            db.query("SELECT user_id FROM applications WHERE id = ?", [appId], (e, r) => {
                if(r.length > 0) {
                    const msg = status === 'Rejected' 
                        ? `Application Rejected by Ministry. Reason: ${remarks}` 
                        : `Application Verified by Ministry.`;
                    db.query("INSERT INTO notifications (user_id, message) VALUES (?, ?)", [r[0].user_id, msg]);
                }
            });

            res.json({ message: "Ministry Status Updated" });
        });
    });
});

// 5. Disburse Funds (Added Validation)
router.post('/disburse', authenticateToken, adminCheck, (req, res) => {
    const { appId } = req.body;

    // Check if Ministry is verified before disbursing
    const checkSql = "SELECT ministry_verification FROM applications WHERE id = ?";
    db.query(checkSql, [appId], (err, result) => {
        if(err || result.length === 0) return res.status(400).json({ error: "Application not found" });
        
        if(result[0].ministry_verification !== 'Verified') {
            return res.status(400).json({ error: "Cannot disburse. Ministry verification pending." });
        }

        db.query("UPDATE applications SET is_disbursed = 1 WHERE id = ?", [appId], (err) => {
            if (err) return res.status(500).json({ error: err });
            
            // Log Action
            db.query("INSERT INTO audit_logs (action_type, performed_by, target_app) VALUES (?, ?, ?)", 
            ['DISBURSE', req.user.id, appId]);

            // Notification
            db.query("SELECT user_id FROM applications WHERE id = ?", [appId], (e, r) => {
                if(r.length > 0) {
                    const msg = `Scholarship amount has been disbursed to your bank account!`;
                    db.query("INSERT INTO notifications (user_id, message) VALUES (?, ?)", [r[0].user_id, msg]);
                }
            });

            res.json({ message: "Funds Disbursed Successfully!" });
        });
    });
});

// 6. Get Statistics for Dashboard Chart
router.get('/stats', authenticateToken, adminCheck, (req, res) => {
    const sql = `SELECT institute_verification as status, COUNT(*) as count FROM applications GROUP BY institute_verification`;
    db.query(sql, (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.json(result);
    });
});

// 7. Get Decrypted User Details (Aadhaar & Bank)
// FIXED: Now joins users and bank_details tables correctly
router.get('/user-details/:appId', authenticateToken, adminCheck, (req, res) => {
    const { decrypt } = require('../utils/encryption');
    
    // Step 1: Get User ID from Application ID
    db.query("SELECT user_id FROM applications WHERE id = ?", [req.params.appId], (err, result) => {
        if(err || result.length === 0) return res.status(404).json({ error: "Application not found" });
        
        const userId = result[0].user_id;
        
        // Step 2: Join Users and Bank Details tables
        const sql = `
            SELECT u.aadhaar, b.account_number, b.ifsc_code 
            FROM users u 
            JOIN bank_details b ON u.id = b.user_id 
            WHERE u.id = ?`;
            
        db.query(sql, [userId], (err2, dataResult) => {
            if(err2) return res.status(500).json({ error: err2 });
            if(dataResult.length === 0) return res.status(404).json({ error: "User bank details missing" });
            
            const user = dataResult[0];
            
            // Step 3: Decrypt Data
            let decryptedData = {};
            try {
                if(user.aadhaar) decryptedData.aadhaar = decrypt(JSON.parse(user.aadhaar));
                if(user.account_number) decryptedData.bank_account = decrypt(JSON.parse(user.account_number));
                decryptedData.ifsc_code = user.ifsc_code;
            } catch(e) {
                console.error("Decryption error", e);
                return res.status(500).json({ error: "Decryption failed" });
            }
            
            res.json(decryptedData);
        });
    });
});

module.exports = router;