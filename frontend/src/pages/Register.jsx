import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

export default function Register() {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });
            const data = await response.json();
            
            if (response.ok) {
                navigate('/login');
            } else {
                setError(data.error);
            }
        } catch (err) {
            setError('Server connection failed');
        }
    };

    return (
        <div className="auth-container">
            <div className="glass-panel" style={{ width: '400px' }}>
                <h2 className="text-center">Create Account</h2>
                <p className="text-center" style={{ marginBottom: '2rem' }}>Join our secure banking platform</p>
                {error && <p className="text-danger text-center" style={{ marginBottom: '1rem' }}>{error}</p>}
                
                <form onSubmit={handleRegister}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input type="text" required className="form-input" placeholder="Enter your name"
                            value={name} onChange={e => setName(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" required className="form-input" placeholder="Enter your email"
                            value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <input type="password" required className="form-input" placeholder="Create a password"
                            value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                    <button type="submit" className="btn-primary mt-4">Register</button>
                    <p className="text-center mt-4">
                        Already have an account? <Link to="/login" className="text-accent">Login</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
