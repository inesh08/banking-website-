const express = require('express');
const db = require('../db');
const authMiddleware = require('../middleware/authMiddleware');
const PDFDocument = require('pdfkit');

const router = express.Router();

router.get('/history', authMiddleware, (req, res) => {
    const { startDate, endDate, generatePdf } = req.query;
    
    let query = 'SELECT * FROM transactions WHERE sender_id = ? OR receiver_id = ?';
    let params = [req.user.id, req.user.id];
    
    if (startDate && endDate) {
        query += ' AND created_at BETWEEN ? AND ?';
        params.push(`${startDate} 00:00:00`, `${endDate} 23:59:59`);
    }
    query += ' ORDER BY created_at DESC';

    db.all(query, params, (err, transactions) => {
        if (err) return res.status(500).json({ error: 'Failed to fetch transactions' });
        
        if (generatePdf === 'true') {
            const doc = new PDFDocument();
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename=statement.pdf');
            
            doc.pipe(res);
            doc.fontSize(20).text('Bank Statement', { align: 'center' });
            doc.moveDown();
            
            transactions.forEach(tx => {
                doc.fontSize(12).text(`Date: ${tx.created_at} | Amount: Rs ${tx.amount.toFixed(2)} | Type: ${tx.type}`);
                doc.moveDown(0.5);
            });
            doc.end();
        } else {
            res.json(transactions);
        }
    });
});

router.post('/transfer', authMiddleware, (req, res) => {
    const senderId = req.user.id;
    const { beneficiaryId, amount } = req.body;
    
    if (!beneficiaryId || amount <= 0) {
        return res.status(400).json({ error: 'Invalid transfer details' });
    }

    // Lookup beneficiary
    db.get('SELECT account_number, ifsc_code FROM beneficiaries WHERE id = ? AND user_id = ?', [beneficiaryId, senderId], (err, beneficiary) => {
        if (err || !beneficiary) return res.status(404).json({ error: 'Beneficiary not found' });

        const targetAccount = beneficiary.account_number;

        db.serialize(() => {
            db.run('BEGIN TRANSACTION;');

            db.get('SELECT balance, account_number FROM accounts WHERE user_id = ?', [senderId], (err, senderAccount) => {
                if (err || !senderAccount || senderAccount.balance < amount) {
                    db.run('ROLLBACK;');
                    return res.status(400).json({ error: 'Insufficient funds' });
                }

                if (senderAccount.account_number === targetAccount) {
                    db.run('ROLLBACK;');
                    return res.status(400).json({ error: 'Cannot transfer to your own account via this method' });
                }

                db.run('UPDATE accounts SET balance = balance - ? WHERE user_id = ?', [amount, senderId]);

                // Check if target account exists internally
                db.get('SELECT user_id FROM accounts WHERE account_number = ?', [targetAccount], (err, receiverAccount) => {
                    const receiverId = receiverAccount ? receiverAccount.user_id : null;
                    
                    if (receiverId) {
                        db.run('UPDATE accounts SET balance = balance + ? WHERE user_id = ?', [amount, receiverId]);
                    }

                    db.run('INSERT INTO transactions (sender_id, receiver_id, amount) VALUES (?, ?, ?)', [senderId, receiverId, amount], function(err) {
                        if (err) {
                            db.run('ROLLBACK;');
                            return res.status(500).json({ error: 'Transaction failed' });
                        }
                        
                        db.run('COMMIT;', function(commitErr) {
                            if (commitErr) {
                                db.run('ROLLBACK;');
                                return res.status(500).json({ error: 'Transaction commit failed' });
                            }
                            
                            // Emit real-time socket event to the recipient if they are currently online
                            const io = req.app.get('io');
                            if (io && receiverId && global.connectedUsers[receiverId]) {
                                io.to(global.connectedUsers[receiverId]).emit('receive_transfer', { amount });
                            }

                            res.json({ message: 'Transfer successful', external: !receiverId });
                        });
                    });
                });
            });
        });
    });
});

module.exports = router;
