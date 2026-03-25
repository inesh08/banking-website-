import React, { useState, useEffect } from 'react';
import { User, CheckCircle } from 'lucide-react';

export default function Profile({ token }) {
    const [profile, setProfile] = useState({ name: '', phone: '', address: '', email: '', kyc_status: '' });
    const [file, setFile] = useState(null);
    const [statusMsg, setStatusMsg] = useState('');

    const fetchProfile = async () => {
        const res = await fetch('http://localhost:5000/api/profile', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) setProfile(await res.json());
    };

    useEffect(() => { fetchProfile(); }, []);

    const updateProfile = async (e) => {
        e.preventDefault();
        const res = await fetch('http://localhost:5000/api/profile', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            body: JSON.stringify({ name: profile.name, phone: profile.phone, address: profile.address })
        });
        if (res.ok) setStatusMsg('Profile updated!');
    };

    const uploadKyc = async (e) => {
        e.preventDefault();
        if (!file) return;
        const formData = new FormData();
        formData.append('kyc_document', file);

        const res = await fetch('http://localhost:5000/api/profile/kyc', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}` },
            body: formData
        });
        if (res.ok) {
            setStatusMsg('KYC Uploaded successfully!');
            fetchProfile();
        }
    };

    return (
        <div>
            <div className="header">
                <div>
                    <h1>Profile & KYC</h1>
                    <p>Manage your account security and documents.</p>
                </div>
            </div>

            <div className="grid-2">
                <div className="glass-panel">
                    <h2>Personal Information</h2>
                    {statusMsg && <p className="text-accent" style={{ marginBottom: '1rem' }}>{statusMsg}</p>}
                    <form onSubmit={updateProfile}>
                        <div className="form-group">
                            <label>Full Name</label>
                            <input type="text" className="form-input" value={profile.name} onChange={e => setProfile({...profile, name: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>Phone Number</label>
                            <input type="text" className="form-input" value={profile.phone || ''} onChange={e => setProfile({...profile, phone: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>Mailing Address</label>
                            <input type="text" className="form-input" value={profile.address || ''} onChange={e => setProfile({...profile, address: e.target.value})} />
                        </div>
                        <div className="form-group">
                            <label>Email (Read-only)</label>
                            <input type="email" readOnly className="form-input" value={profile.email} style={{ opacity: 0.5 }} />
                        </div>
                        <button type="submit" className="btn-primary mt-4">Save Changes</button>
                    </form>
                </div>

                <div className="glass-panel">
                    <h2>KYC Verification</h2>
                    <div style={{ marginBottom: '2rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '8px' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                            <span style={{ fontWeight: 600, marginRight: '12px' }}>Status:</span>
                            {profile.kyc_status === 'pending' ? (
                                <span style={{ color: 'orange' }}>Pending Upload</span>
                            ) : profile.kyc_status === 'uploaded' ? (
                                <span style={{ color: 'var(--primary-color)' }}>Under Review</span>
                            ) : (
                                <span className="text-accent" style={{ display: 'flex', alignItems: 'center' }}><CheckCircle size={16} style={{ marginRight: 4 }}/> Verified</span>
                            )}
                        </div>
                    </div>
                    
                    <form onSubmit={uploadKyc}>
                        <div className="form-group">
                            <label>Upload Secure Document (PDF/JPG)</label>
                            <input type="file" className="form-input" style={{ padding: '0.5rem' }} onChange={e => setFile(e.target.files[0])} />
                        </div>
                        <button type="submit" className="btn-secondary" disabled={profile.kyc_status === 'verified'} style={{ width: '100%', padding: '0.75rem', borderRadius: '8px' }}>
                            Secure Upload
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
