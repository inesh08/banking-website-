import React, { useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useKeystrokeMonitor } from '../hooks/useKeystrokeMonitor';
import { Key } from 'lucide-react';

export default function Login({ setAuthToken }) {
    const passwordRef = useRef(null);
    const keystrokeData = useKeystrokeMonitor(passwordRef);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, keystrokeData })
            });
            const data = await response.json();
            
            if (response.ok) {
                setAuthToken(data.token);
                navigate('/dashboard');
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
                <h2 className="text-center">Welcome Back</h2>
                <p className="text-center" style={{ marginBottom: '2rem' }}>Secure Zero-Trust Authentication</p>
                {error && <p className="text-danger text-center" style={{ marginBottom: '1rem' }}>{error}</p>}
                
                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label>Email Address</label>
                        <input type="email" required className="form-input" placeholder="Enter your email"
                            value={email} onChange={e => setEmail(e.target.value)} />
                    </div>
                    <div className="form-group">
                        <label>Password <Key size={14} style={{ display: 'inline', marginLeft: 4 }} /></label>
                        <input type="password" required className="form-input" placeholder="Enter your password"
                            ref={passwordRef} value={password} onChange={e => setPassword(e.target.value)} />
                    </div>
                    <button type="submit" className="btn-primary mt-4">Login Securely</button>
                    <p className="text-center mt-4">
                        Don't have an account? <Link to="/register" className="text-accent">Sign up</Link>
                    </p>
                </form>
            </div>
        </div>
    );
}
