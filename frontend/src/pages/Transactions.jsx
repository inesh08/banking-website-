import React, { useState, useEffect } from 'react';
import { Download } from 'lucide-react';

export default function Transactions({ token }) {
    const [transactions, setTransactions] = useState([]);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');

    const fetchHistory = async () => {
        let url = 'http://localhost:5000/api/transactions/history';
        if (startDate && endDate) {
            url += `?startDate=${startDate}&endDate=${endDate}`;
        }
        try {
            const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
            if (res.ok) setTransactions(await res.json());
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchHistory();
    }, [startDate, endDate]);

    const handleDownload = () => {
        let url = 'http://localhost:5000/api/transactions/history?generatePdf=true';
        if (startDate && endDate) {
            url += `&startDate=${startDate}&endDate=${endDate}`;
        }
        fetch(url, { headers: { Authorization: `Bearer ${token}` } })
            .then(res => res.blob())
            .then(blob => {
                const link = document.createElement('a');
                link.href = URL.createObjectURL(blob);
                link.download = 'statement.pdf';
                link.click();
            });
    };

    return (
        <div>
            <div className="header">
                <div>
                    <h1>Transaction History</h1>
                    <p>View and download your statements.</p>
                </div>
                <button onClick={handleDownload} className="btn-primary" style={{ width: 'auto', display: 'flex', alignItems: 'center' }}>
                    <Download size={18} style={{ marginRight: '8px' }}/> Download PDF
                </button>
            </div>

            <div className="glass-panel" style={{ marginBottom: '2rem', display: 'flex', gap: '1rem', alignItems: 'flex-end' }}>
                <div className="form-group" style={{ margin: 0 }}>
                    <label>Start Date</label>
                    <input type="date" className="form-input" value={startDate} onChange={e => setStartDate(e.target.value)} />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                    <label>End Date</label>
                    <input type="date" className="form-input" value={endDate} onChange={e => setEndDate(e.target.value)} />
                </div>
                <button onClick={() => { setStartDate(''); setEndDate(''); }} className="btn-secondary" style={{ padding: '0.75rem 1rem' }}>Clear Filters</button>
            </div>

            <div className="glass-panel">
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                    <thead>
                        <tr style={{ borderBottom: '1px solid var(--card-border)' }}>
                            <th style={{ padding: '1rem' }}>Date</th>
                            <th style={{ padding: '1rem' }}>Type</th>
                            <th style={{ padding: '1rem' }}>Status</th>
                            <th style={{ padding: '1rem', textAlign: 'right' }}>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        {transactions.map(tx => (
                            <tr key={tx.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                <td style={{ padding: '1rem' }}>{new Date(tx.created_at).toLocaleString()}</td>
                                <td style={{ padding: '1rem', textTransform: 'capitalize' }}>{tx.type}</td>
                                <td style={{ padding: '1rem' }}>
                                    <span style={{ background: tx.status === 'completed' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)', color: tx.status === 'completed' ? 'var(--accent-color)' : 'var(--danger-color)', padding: '4px 8px', borderRadius: '4px', fontSize: '0.85rem' }}>
                                        {tx.status}
                                    </span>
                                </td>
                                <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 600 }}>
                                    ₹{tx.amount.toFixed(2)}
                                </td>
                            </tr>
                        ))}
                        {transactions.length === 0 && (
                            <tr><td colSpan="4" style={{ padding: '2rem', textAlign: 'center' }}>No transactions found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
