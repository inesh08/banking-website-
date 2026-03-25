const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkey_for_banking_app';

router.post('/register', async (req, res) => {
    const { name, email, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        db.run('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [name, email, hashedPassword], function(err) {
            if (err) {
                return res.status(400).json({ error: 'Email already exists or invalid data.' });
            }
            const userId = this.lastID;
            
            // Generate a random 10 digit account number
            const generateAccountNumber = () => Math.floor(1000000000 + Math.random() * 9000000000).toString();
            const accNum = generateAccountNumber();
            const ifsc = 'BANK0001234';

            // Create a default account with $1000 for testing
            db.run('INSERT INTO accounts (user_id, account_number, ifsc_code, balance) VALUES (?, ?, ?, ?)', [userId, accNum, ifsc, 1000.00], (err) => {
                if (err) console.error(err);
                res.status(201).json({ message: 'User registered successfully with a default checking account.' });
            });
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error' });
    }
});

router.post('/login', async (req, res) => {
    const { email, password, keystrokeData } = req.body;
    
    db.get('SELECT * FROM users WHERE email = ?', [email], async (err, user) => {
        if (err || !user) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }
        
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }
        
        // Save keystroke data if provided for zero-trust keystroke monitoring
        if (keystrokeData) {
            db.run('INSERT INTO keystroke_logs (user_id, payload) VALUES (?, ?)', [user.id, JSON.stringify(keystrokeData)], (err) => {
                if (err) console.error('Failed to log keystroke data', err);
            });
        }
        
        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: { id: user.id, name: user.name, email: user.email } });
    });
});

module.exports = router;
