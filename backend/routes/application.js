const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const db = require('../config/db');
const authenticateToken = require('../middleware/auth');

// --- SECURE STORAGE CONFIG ---
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = `./uploads/secure_docs/${req.user.id}`;
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, uuidv4() + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// --- UPLOAD PMSS DOCUMENTS ---
router.post('/upload-documents', authenticateToken, upload.fields([
    { name: 'marksheet', maxCount: 1 },
    { name: 'bonafide', maxCount: 1 },
    { name: 'service_cert', maxCount: 1 },
    { name: 'death_cert', maxCount: 1 },
    { name: 'bank_passbook', maxCount: 1 },
    { name: 'photo', maxCount: 1 }
]), (req, res) => {
    
    const userId = req.user.id;
    const files = req.files;

    // 1. Find or Create Application
    const findAppSql = "SELECT id FROM applications WHERE user_id = ? LIMIT 1";
    db.query(findAppSql, [userId], (err, appResult) => {
        if (err) return res.status(500).json({ error: "DB Error finding application" });
        
        let appId;
        
        // Helper function to process files
        const processFiles = (appId) => {
            const docValues = [];
            
            // Safely iterate over files
            if (files && Object.keys(files).length > 0) {
                Object.keys(files).forEach(key => {
                    const file = files[key][0];
                    const fileBuffer = fs.readFileSync(file.path);
                    const hash = crypto.createHash('sha256').update(fileBuffer).digest('hex');
                    docValues.push([userId, key, file.path, hash]);
                });
            }

            // FIX: Only insert if we have files
            if (docValues.length > 0) {
                const docSql = "INSERT INTO documents (user_id, doc_type, file_path, file_hash) VALUES ?";
                db.query(docSql, [docValues], (err2) => {
                    if (err2) return res.status(500).json({ error: "Error saving documents" });
                    finish();
                });
            } else {
                finish(); // Finish without inserting if no files
            }
        };

        const finish = () => {
            db.query("UPDATE applications SET status = 'Document Uploaded' WHERE id = ?", [appId]);
            res.json({ message: "Documents Uploaded Successfully!" });
        };

        if (appResult.length === 0) {
            // Create one if missing
            db.query("INSERT INTO applications (user_id, status, institute_verification, ministry_verification) VALUES (?, 'Pending', 'Pending', 'Pending')", [userId], (e, r) => {
                if(e) return res.status(500).json({ error: "Could not create application record" });
                appId = r.insertId;
                processFiles(appId);
            });
        } else {
            appId = appResult[0].id;
            processFiles(appId);
        }
    });
});

// --- GET APPLICATION STATUS ---
router.get('/my-status', authenticateToken, (req, res) => {
    const sql = `SELECT a.*, u.name as student_name, u.email 
                 FROM applications a 
                 JOIN users u ON a.user_id = u.id 
                 WHERE a.user_id = ?`;
    db.query(sql, [req.user.id], (err, result) => {
        if (err) return res.status(500).json({ error: err });
        res.json(result);
    });
});

module.exports = router;