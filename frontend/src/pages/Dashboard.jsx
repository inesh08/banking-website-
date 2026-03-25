import React, { useState, useEffect } from 'react';
import { Send, Activity, DollarSign, UserPlus, CreditCard } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { io } from 'socket.io-client';

export default function Dashboard({ token }) {
    const [dashboardData, setDashboardData] = useState({ balance: 0, account_number: '', ifsc_code: '', recentTransactions: [] });
    const [beneficiaries, setBeneficiaries] = useState([]);
    
    // Transfer state
    const [receiverId, setReceiverId] = useState(''); // beneficiaryId
    const [amount, setAmount] = useState('');
    const [transferStatus, setTransferStatus] = useState({ type: '', message: '' });

    // Add beneficiary state
    const [newBenName, setNewBenName] = useState('');
    const [newBenAcc, setNewBenAcc] = useState('');
    const [newBenIfsc, setNewBenIfsc] = useState('');
    const [benStatus, setBenStatus] = useState({ type: '', message: '' });

    const fetchDashboard = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/accounts/dashboard', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.ok) setDashboardData(await res.json());
            
            const benRes = await fetch('http://localhost:5000/api/accounts/beneficiaries', {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (benRes.ok) setBeneficiaries(await benRes.json());
        } catch (err) {
            console.error("Failed to fetch dashboard data");
        }
    };

    useEffect(() => {
        fetchDashboard();

        const socket = io('http://localhost:5000');
        if (token) {
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                socket.emit('register', payload.id);
            } catch(e) {}
        }

        socket.on('receive_transfer', (data) => {
            // Instantly re-fetch without refreshing page to dynamically update the entire UI state (Balance, Charts, History)
            fetchDashboard();
            setTransferStatus({ type: 'success', message: `Incoming Transfer: Received ₹${data.amount.toFixed(2)} instantly!` });
            
            setTimeout(() => setTransferStatus({ type: '', message: '' }), 5000);
        });

        return () => socket.disconnect();
    }, [token]);

    const handleAddBeneficiary = async (e) => {
        e.preventDefault();
        setBenStatus({ type: '', message: '' });
        try {
            const res = await fetch('http://localhost:5000/api/accounts/beneficiaries', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                body: JSON.stringify({ name: newBenName, account_number: newBenAcc, ifsc_code: newBenIfsc })
            });
            const data = await res.json();
            if (res.ok) {
                setBenStatus({ type: 'success', message: 'Beneficiary added successfully!' });
                setNewBenName(''); setNewBenAcc(''); setNewBenIfsc('');
                fetchDashboard();
            } else {
                setBenStatus({ type: 'error', message: data.error });
            }
        } catch(err) {
            setBenStatus({ type: 'error', message: 'Failed to add beneficiary.' });
        }
    };

    const handleTransfer = async (e) => {
        e.preventDefault();
        setTransferStatus({ type: '', message: '' });
        try {
            const res = await fetch('http://localhost:5000/api/transactions/transfer', {
                method: 'POST',
                headers: { 
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ beneficiaryId: receiverId, amount: parseFloat(amount) })
            });
            
            const data = await res.json();
            if (res.ok) {
                setTransferStatus({ type: 'success', message: `Transfer successful! ${data.external ? '(External NEFT)' : '(Internal Txn)'}` });
                setAmount('');
                setReceiverId('');
                fetchDashboard(); 
            } else {
                setTransferStatus({ type: 'error', message: data.error });
            }
        } catch (err) {
            setTransferStatus({ type: 'error', message: 'Transfer failed' });
        }
    };

    const chartData = [...dashboardData.recentTransactions].reverse().map(tx => ({
        date: new Date(tx.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        Amount: tx.amount
    }));

    return (
        <div className="dashboard-container" style={{ padding: '0', maxWidth: '100%' }}>
            <div className="header" style={{ marginBottom: '2rem' }}>
                <div>
                    <h1>Welcome Back</h1>
                    <p>Here is your account overview.</p>
                </div>
            </div>

            <div className="grid-2">
                <main>
                    <div className="glass-panel" style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                                <DollarSign size={24} className="text-accent" style={{ marginRight: '12px' }}/>
                                <h2 style={{ margin: 0 }}>Available Balance</h2>
                            </div>
                            <h1 style={{ fontSize: '3rem', margin: 0 }}>
                                ₹{dashboardData.balance.toFixed(2)}
                            </h1>
                        </div>
                        <div style={{ textAlign: 'right', color: 'var(--text-muted)' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', marginBottom: '4px' }}>
                                <CreditCard size={16} style={{ marginRight: '8px' }}/>
                                <span style={{ fontWeight: 600 }}>Account No:</span>
                            </div>
                            <div style={{ fontSize: '1.2rem', color: 'var(--text-main)', marginBottom: '8px' }}>
                                A/C {dashboardData.account_number || 'Loading...'}
                            </div>
                            <div style={{ fontSize: '0.9rem' }}>IFSC: {dashboardData.ifsc_code || 'Loading...'}</div>
                        </div>
                    </div>

                    <div className="glass-panel">
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                            <Activity size={24} className="text-primary" style={{ marginRight: '12px' }}/>
                            <h2 style={{ margin: 0 }}>Spending Analysis</h2>
                        </div>
                        
                        <div style={{ height: '300px', width: '100%', marginTop: '2rem' }}>
                            {chartData.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <LineChart data={chartData}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                                        <XAxis dataKey="date" stroke="var(--text-muted)" />
                                        <YAxis stroke="var(--text-muted)" />
                                        <Tooltip contentStyle={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--card-border)', color: '#fff', borderRadius: '8px' }} />
                                        <Line type="monotone" dataKey="Amount" stroke="var(--primary-color)" strokeWidth={3} dot={{ r: 4, strokeWidth: 2 }} activeDot={{ r: 6 }} />
                                    </LineChart>
                                </ResponsiveContainer>
                            ) : (
                                <div style={{ display: 'flex', height: '100%', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                                    Make a transaction to view analysis.
                                </div>
                            )}
                        </div>
                    </div>
                </main>

                <aside>
                    <div className="glass-panel" style={{ marginBottom: '2rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                            <Send size={20} className="text-primary" style={{ marginRight: '12px' }}/>
                            <h2 style={{ margin: 0 }}>Quick Transfer</h2>
                        </div>
                        
                        {transferStatus.message && (
                            <p className={transferStatus.type === 'error' ? 'text-danger' : 'text-accent'} style={{ marginBottom: '1rem' }}>
                                {transferStatus.message}
                            </p>
                        )}

                        <form onSubmit={handleTransfer}>
                            <div className="form-group">
                                <label>Select Beneficiary</label>
                                <select className="form-input" required value={receiverId} onChange={e => setReceiverId(e.target.value)}>
                                    <option value="">Choose payee...</option>
                                    {beneficiaries.map(b => (
                                        <option key={b.id} value={b.id}>{b.name} ({b.account_number})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Amount (₹)</label>
                                <input type="number" step="0.01" min="0.01" required className="form-input" 
                                    placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} />
                            </div>
                            <button type="submit" className="btn-primary mt-4" disabled={beneficiaries.length === 0}>
                                {beneficiaries.length === 0 ? 'Add a Beneficiary First' : 'Confirm Transfer'}
                            </button>
                        </form>
                    </div>

                    <div className="glass-panel">
                        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '1rem' }}>
                            <UserPlus size={20} className="text-accent" style={{ marginRight: '12px' }}/>
                            <h2 style={{ margin: 0, fontSize: '1.2rem' }}>Add Beneficiary</h2>
                        </div>
                        
                        {benStatus.message && (
                            <p className={benStatus.type === 'error' ? 'text-danger' : 'text-accent'} style={{ marginBottom: '1rem', fontSize: '0.9rem' }}>
                                {benStatus.message}
                            </p>
                        )}

                        <form onSubmit={handleAddBeneficiary}>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label>Payee Name</label>
                                <input type="text" required className="form-input" placeholder="e.g. John Doe"
                                    value={newBenName} onChange={e => setNewBenName(e.target.value)} />
                            </div>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label>Account Number</label>
                                <input type="text" required className="form-input" placeholder="10 digit A/C NO"
                                    value={newBenAcc} onChange={e => setNewBenAcc(e.target.value)} />
                            </div>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label>IFSC Code</label>
                                <input type="text" required className="form-input" placeholder="e.g. BANK0001234"
                                    value={newBenIfsc} onChange={e => setNewBenIfsc(e.target.value)} />
                            </div>
                            <button type="submit" className="btn-secondary" style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', cursor: 'pointer' }}>
                                Save Beneficiary
                            </button>
                        </form>

                        {/* Persisted Saved Beneficiaries List */}
                        <div style={{ marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--card-border)' }}>
                            <h3 style={{ fontSize: '1rem', marginBottom: '1rem', color: 'var(--text-main)' }}>Saved Beneficiaries</h3>
                            {beneficiaries.length === 0 ? (
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>No saved beneficiaries yet.</p>
                            ) : (
                                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                                    {beneficiaries.map(b => (
                                        <li key={b.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.85rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)', fontSize: '0.9rem' }}>
                                            <div>
                                                <strong style={{ color: 'var(--primary-color)', display: 'block', fontSize: '1rem' }}>{b.name}</strong>
                                                <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>IFSC: {b.ifsc_code}</span>
                                            </div>
                                            <div style={{ color: 'var(--text-muted)', textAlign: 'right' }}>
                                                A/C: ****{b.account_number.slice(-4)}
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
}
