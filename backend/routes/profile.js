const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`);
    }
});
const upload = multer({ storage });

router.get('/', authMiddleware, (req, res) => {
    db.get('SELECT id, name, email, phone, address, kyc_status, kyc_path FROM users WHERE id = ?', [req.user.id], (err, user) => {
        if (err || !user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    });
});

router.put('/', authMiddleware, (req, res) => {
    const { name, phone, address } = req.body;
    db.run('UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?', [name, phone, address, req.user.id], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to update profile' });
        res.json({ message: 'Profile updated successfully' });
    });
});

router.post('/kyc', authMiddleware, upload.single('kyc_document'), (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'Please upload a document' });
    
    const filePath = req.file.path;
    db.run(`UPDATE users SET kyc_status = 'uploaded', kyc_path = ? WHERE id = ?`, [filePath, req.user.id], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to update KYC status' });
        res.json({ message: 'KYC Document uploaded successfully. Under review.' });
    });
});

module.exports = router;
