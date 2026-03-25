const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/cards', authMiddleware, (req, res) => {
    db.all('SELECT * FROM cards WHERE user_id = ?', [req.user.id], (err, cards) => {
        if (err) return res.status(500).json({ error: 'Failed to fetch cards' });
        res.json(cards);
    });
});

router.post('/cards', authMiddleware, (req, res) => {
    const { cardType } = req.body;
    const cardNum = Math.floor(1000000000000000 + Math.random() * 9000000000000000).toString();
    const cvv = Math.floor(100 + Math.random() * 900).toString();
    
    const date = new Date();
    date.setFullYear(date.getFullYear() + 4);
    const expiry = `${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getFullYear()).slice(-2)}`;
    
    const limit = cardType === 'Credit' ? 100000.0 : 50000.0;

    db.run('INSERT INTO cards (user_id, card_number, card_type, cvv, expiry_date, spending_limit, points) VALUES (?, ?, ?, ?, ?, ?, ?)', 
        [req.user.id, cardNum, cardType || 'Debit', cvv, expiry, limit, 0], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to request card' });
        res.json({ message: 'Card requested successfully', cardId: this.lastID });
    });
});

router.put('/cards/:id/status', authMiddleware, (req, res) => {
    const { status } = req.body; // 'active', 'frozen', 'cancelled'
    if (!['active', 'frozen', 'cancelled'].includes(status)) return res.status(400).json({ error: 'Invalid status' });

    db.run(`UPDATE cards SET status = ? WHERE id = ? AND user_id = ?`, [status, req.params.id, req.user.id], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to update card status' });
        res.json({ message: `Card ${status} successfully` });
    });
});

router.put('/cards/:id/limit', authMiddleware, (req, res) => {
    const { limit } = req.body;
    db.run(`UPDATE cards SET spending_limit = ? WHERE id = ? AND user_id = ?`, [parseFloat(limit), req.params.id, req.user.id], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to update limit' });
        res.json({ message: 'Limit updated successfully' });
    });
});

router.get('/loans', authMiddleware, (req, res) => {
    db.all('SELECT * FROM loans WHERE user_id = ?', [req.user.id], (err, loans) => {
        if (err) return res.status(500).json({ error: 'Failed to fetch loans' });
        res.json(loans);
    });
});

router.post('/loans', authMiddleware, (req, res) => {
    const { amount, reason } = req.body;
    db.run('INSERT INTO loans (user_id, amount, reason) VALUES (?, ?, ?)', [req.user.id, amount, reason], function(err) {
        if (err) return res.status(500).json({ error: 'Failed to apply for loan' });
        res.json({ message: 'Loan application submitted successfully', loanId: this.lastID });
    });
});

module.exports = router;
