const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/dashboard', authMiddleware, (req, res) => {
    const userId = req.user.id;
    
    db.get('SELECT balance, account_number, ifsc_code FROM accounts WHERE user_id = ?', [userId], (err, account) => {
        if (err || !account) return res.status(404).json({ error: 'Account not found' });
        
        db.all('SELECT * FROM transactions WHERE sender_id = ? OR receiver_id = ? ORDER BY created_at DESC LIMIT 10', [userId, userId], (err, transactions) => {
            if (err) return res.status(500).json({ error: 'Failed to fetch transactions' });
            
            res.json({
                balance: account.balance,
                account_number: account.account_number,
                ifsc_code: account.ifsc_code,
                recentTransactions: transactions
            });
        });
    });
});

// Beneficiaries
router.get('/beneficiaries', authMiddleware, (req, res) => {
    const userId = req.user.id;
    db.all('SELECT * FROM beneficiaries WHERE user_id = ? ORDER BY created_at DESC', [userId], (err, beneficiaries) => {
        if (err) return res.status(500).json({ error: 'Failed to fetch beneficiaries' });
        res.json(beneficiaries);
    });
});

router.post('/beneficiaries', authMiddleware, (req, res) => {
    const userId = req.user.id;
    const { name, account_number, ifsc_code } = req.body;
    
    if (!name || !account_number || !ifsc_code) {
        return res.status(400).json({ error: 'All fields are required' });
    }

    db.run('INSERT INTO beneficiaries (user_id, name, account_number, ifsc_code) VALUES (?, ?, ?, ?)', [userId, name, account_number, ifsc_code], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to add beneficiary' });
        res.json({ message: 'Beneficiary added', beneficiaryId: this.lastID });
    });
});

router.delete('/beneficiaries/:id', authMiddleware, (req, res) => {
    const userId = req.user.id;
    db.run('DELETE FROM beneficiaries WHERE id = ? AND user_id = ?', [req.params.id, userId], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to delete beneficiary' });
        res.json({ message: 'Beneficiary removed successfully' });
    });
});

module.exports = router;
