import React, { useEffect, useState } from 'react';
import { api } from './api';
import { useAuth } from './context/AuthContext';
import { LoadingBox, EmptyBox, ErrorBox } from './components/UIStatus';

export default function Profile() {
    const { saveUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [name, setName] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        api('/profile')
            .then(({ user }) => {
                setProfile(user);
                setName(user.name);
            })
            .catch((err) => setError(err.message));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isEditing) {
            setMessage('');
            setIsEditing(true);
            return;
        }
        if (!name.trim()) {
            setError('Name cannot be empty.');
            return;
        }
        setSaving(true);
        setError('');
        try {
            const { user } = await api('/profile', { method: 'PUT', body: { name: name.trim() } });
            setProfile(user);
            saveUser(user);
            setIsEditing(false);
            setMessage('Profile updated.');
        } catch (err) {
            setError(err.message);
        } finally {
            setSaving(false);
        }
    };

    const handleToggleEdit = (e) => {
        e.preventDefault();
        setError('');
        if (isEditing) {
            setLoading(true);
            try {
                setIsEditing(false);
            } catch (err) {
                setError(err?.message || 'Failed to save profile changes.');
            } finally {
                setLoading(false);
            }
        } else {
            setIsEditing(true);
        }
    };

    if (loading) {
        return (
            <LoadingBox
                title="Saving profile..."
                description="Please wait while updating your profile details."
            />
        );
    }

    if (error) {
        return <ErrorBox title="Something went wrong" description={error} />;
    }

    if (!user) {
        return (
            <EmptyBox
                title="No profile found"
                description="Profile information is unavailable."
            />
        );
    }

    const handleCancel = () => {
        setName(profile.name);
        setError('');
        setIsEditing(false);
    };

    if (!profile) {
        return <div style={styles.page}><div style={styles.card}>{error || 'Loading...'}</div></div>;
    }

    return (
        <div style={styles.page}>
            <div style={styles.card}>
                <h2 style={styles.title}>My Profile</h2>
                <p style={styles.subtitle}>
                    {isEditing ? 'Update your account details' : 'View and manage your profile'}
                </p>

                {message && <div className="lib-alert-success">{message}</div>}
                {error && <div className="lib-alert-error">{error}</div>}

                <form onSubmit={handleSubmit} style={styles.form}>
                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>Full Name</label>
                        {isEditing ? (
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your full name"
                                style={styles.input}
                            />
                        ) : (
                            <div style={styles.plainText}>{profile.name}</div>
                        )}
                    </div>

                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>Email Address</label>
                        <div style={styles.plainText}>{profile.email}</div>
                    </div>

                    <div style={styles.fieldGroup}>
                        <label style={styles.label}>Role</label>
                        <div style={styles.roleBadge}>{profile.role}</div>
                    </div>

                    <button type="submit" style={styles.button} disabled={saving}>
                        {isEditing ? (saving ? 'Saving...' : 'Save Changes') : 'Edit'}
                    </button>
                    {isEditing && (
                        <button type="button" onClick={handleCancel} style={{ ...styles.button, marginTop: 10, background: '#e5e7eb', color: '#374151' }}>
                            Cancel
                        </button>
                    )}
                </form>
            </div>
        </div>
    );
}

const styles = {
    page: {
        minHeight: '100vh',
        backgroundColor: '#f5f6fa',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        padding: '20px',
    },
    card: {
        backgroundColor: '#ffffff',
        width: '100%',
        maxWidth: '400px',
        padding: '36px 32px',
        borderRadius: '12px',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
    },
    title: {
        margin: '0 0 6px 0',
        fontSize: '24px',
        fontWeight: '700',
        color: '#1a1a1a',
        textAlign: 'center',
    },
    subtitle: {
        margin: '0 0 24px 0',
        fontSize: '13px',
        color: '#7a7a7a',
        textAlign: 'center',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '16px',
    },
    fieldGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
    },
    label: {
        fontSize: '13px',
        fontWeight: '600',
        color: '#333333',
    },
    input: {
        width: '100%',
        padding: '10px 12px',
        fontSize: '14px',
        borderRadius: '6px',
        border: '1px solid #dcdcdc',
        outline: 'none',
        backgroundColor: '#ffffff',
        boxSizing: 'border-box',
        color: '#222222',
    },
    plainText: {
        fontSize: '15px',
        color: '#222222',
        padding: '4px 0',
        borderBottom: '1px solid #f0f0f0',
    },
    roleBadge: {
        display: 'inline-block',
        alignSelf: 'flex-start',
        backgroundColor: '#eeeeff',
        color: '#5b5ce6',
        fontWeight: '600',
        fontSize: '13px',
        padding: '4px 12px',
        borderRadius: '20px',
    },
    button: {
        marginTop: '10px',
        width: '100%',
        padding: '11px',
        backgroundColor: '#5b5ce6',
        color: '#ffffff',
        border: 'none',
        borderRadius: '6px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
    },
};