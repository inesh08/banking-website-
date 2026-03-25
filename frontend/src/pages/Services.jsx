import React, { useState, useEffect } from 'react';
import { CheckCircle, ShieldAlert } from 'lucide-react';

export default function Services({ token }) {
    const [cards, setCards] = useState([]);
    const [loans, setLoans] = useState([]);
    const [loanAmount, setLoanAmount] = useState('');
    const [loanReason, setLoanReason] = useState('');

    const [newCardType, setNewCardType] = useState('Debit');
    const [limitUpdates, setLimitUpdates] = useState({});

    const fetchServices = async () => {
        const cRes = await fetch('http://localhost:5000/api/services/cards', { headers: { Authorization: `Bearer ${token}` }});
        if (cRes.ok) setCards(await cRes.json());
        
        const lRes = await fetch('http://localhost:5000/api/services/loans', { headers: { Authorization: `Bearer ${token}` }});
        if (lRes.ok) setLoans(await lRes.json());
    };

    useEffect(() => { fetchServices(); }, [token]);

    const requestCard = async (e) => {
        e.preventDefault();
        const res = await fetch('http://localhost:5000/api/services/cards', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ cardType: newCardType })
        });
        if (res.ok) fetchServices();
    }

    const updateStatus = async (id, status) => {
        const res = await fetch(`http://localhost:5000/api/services/cards/${id}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ status })
        });
        if (res.ok) fetchServices();
    }

    const updateLimit = async (id) => {
        if (!limitUpdates[id]) return;
        const res = await fetch(`http://localhost:5000/api/services/cards/${id}/limit`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ limit: limitUpdates[id] })
        });
        if (res.ok) {
            setLimitUpdates({ ...limitUpdates, [id]: '' });
            fetchServices();
        }
    }

    const applyLoan = async (e) => {
        e.preventDefault();
        const res = await fetch('http://localhost:5000/api/services/loans', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ amount: parseFloat(loanAmount), reason: loanReason })
        });
        if (res.ok) {
            setLoanAmount(''); setLoanReason('');
            fetchServices();
        }
    }

    return (
        <div>
            <div className="header">
                <div>
                    <h1>Banking Services</h1>
                    <p>Manage your Cards and Loans.</p>
                </div>
            </div>

            <div className="grid-2">
                <div className="glass-panel">
                    <h2>Your Secure Cards</h2>
                    <ul className="transaction-list">
                        {cards.map(card => (
                            <li key={card.id} className="transaction-item" style={{ flexDirection: 'column', alignItems: 'flex-start', padding: '1.5rem', background: 'rgba(255,106,0,0.05)', borderRadius: '12px', marginBottom: '1rem', border: '1px solid var(--card-border)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', marginBottom: '1rem' }}>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '1.2rem', color: 'var(--primary-color)' }}>{card.card_type} Card</div>
                                        <div style={{ letterSpacing: '2px', color: 'var(--text-main)', fontSize: '1.1rem', marginTop: '0.5rem' }}>
                                            {card.card_number.match(/.{1,4}/g).join(' ')}
                                        </div>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Status</div>
                                        <div style={{ color: card.status === 'active' ? 'var(--accent-color)' : (card.status === 'frozen' ? 'orange' : 'var(--danger-color)') }}>
                                            {card.status.toUpperCase()}
                                        </div>
                                    </div>
                                </div>
                                
                                <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '1.5rem', width: '100%' }}>
                                    <div><strong>CVV:</strong> {card.cvv}</div>
                                    <div><strong>Exp:</strong> {card.expiry_date}</div>
                                    <div><strong>Limit:</strong> ₹{card.spending_limit}</div>
                                    <div><strong>Points:</strong> {card.points}</div>
                                </div>

                                {card.status !== 'cancelled' && (
                                    <div style={{ display: 'flex', gap: '1rem', width: '100%', flexWrap: 'wrap', alignItems: 'flex-end' }}>
                                        {card.status === 'active' ? (
                                            <button onClick={() => updateStatus(card.id, 'frozen')} className="btn-secondary" style={{ padding: '6px 12px', color: 'orange', borderColor: 'orange' }}>Freeze Card</button>
                                        ) : (
                                            <button onClick={() => updateStatus(card.id, 'active')} className="btn-secondary" style={{ padding: '6px 12px', color: 'var(--accent-color)', borderColor: 'var(--accent-color)' }}>Unfreeze</button>
                                        )}
                                        <button onClick={() => updateStatus(card.id, 'cancelled')} className="btn-secondary" style={{ padding: '6px 12px', color: 'var(--danger-color)', borderColor: 'var(--danger-color)' }}>Cancel Card</button>
                                        
                                        <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto', alignItems: 'center' }}>
                                            <input type="number" placeholder="New Limit" className="form-input" style={{ width: '120px', padding: '0.4rem' }}
                                                value={limitUpdates[card.id] || ''} onChange={e => setLimitUpdates({...limitUpdates, [card.id]: e.target.value})} />
                                            <button onClick={() => updateLimit(card.id)} className="btn-primary" style={{ padding: '0.4rem 1rem' }}>Update Limit</button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        ))}
                        {cards.length === 0 && <p>No active cards.</p>}
                    </ul>
                    
                    <form onSubmit={requestCard} style={{ display: 'flex', gap: '1rem', marginTop: '2rem', alignItems: 'flex-end' }}>
                        <div className="form-group" style={{ margin: 0, flex: 1 }}>
                            <label>Card Type</label>
                            <select className="form-input" value={newCardType} onChange={e => setNewCardType(e.target.value)}>
                                <option value="Debit">Debit Card</option>
                                <option value="Credit">Credit Card</option>
                            </select>
                        </div>
                        <button type="submit" className="btn-primary" style={{ width: 'auto' }}>Generate Virtual Card</button>
                    </form>
                </div>

                <div className="glass-panel">
                    <h2>Apply for Loan</h2>
                    <form onSubmit={applyLoan}>
                        <div className="form-group">
                            <label>Loan Amount (₹)</label>
                            <input type="number" required className="form-input" value={loanAmount} onChange={e => setLoanAmount(e.target.value)} />
                        </div>
                        <div className="form-group">
                            <label>Reason</label>
                            <input type="text" required className="form-input" value={loanReason} onChange={e => setLoanReason(e.target.value)} />
                        </div>
                        <button type="submit" className="btn-primary mt-4">Submit Application</button>
                    </form>

                    <h3 style={{ marginTop: '2rem', fontSize: '1.2rem' }}>My Loans</h3>
                    <ul className="transaction-list">
                        {loans.map(loan => (
                            <li key={loan.id} className="transaction-item" style={{ padding: '0.5rem 0' }}>
                                <div>₹{loan.amount} - {loan.reason}</div>
                                <span style={{ color: loan.status === 'pending' ? 'orange' : 'var(--accent-color)' }}>{loan.status}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
}
