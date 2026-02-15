import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 'student',
        rollNumber: '',
        facultyId: '',
        department: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { register } = useAuth();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        setError('');
    };

    const validateForm = () => {
        if (!formData.name || !formData.email || !formData.password) {
            setError('Please fill in all required fields');
            return false;
        }

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return false;
        }

        if (formData.password.length < 8) {
            setError('Password must be at least 8 characters');
            return false;
        }

        if (!/[A-Z]/.test(formData.password) || !/[a-z]/.test(formData.password) || !/[0-9]/.test(formData.password)) {
            setError('Password must contain uppercase, lowercase, and number');
            return false;
        }

        if (formData.role === 'student' && !formData.rollNumber) {
            setError('Roll number is required for students');
            return false;
        }

        if (formData.role === 'faculty' && !formData.facultyId) {
            setError('Faculty ID is required for faculty');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!validateForm()) return;

        setLoading(true);
        setError('');

        const result = await register({
            name: formData.name,
            email: formData.email,
            password: formData.password,
            role: formData.role,
            rollNumber: formData.role === 'student' ? formData.rollNumber : undefined,
            facultyId: formData.role === 'faculty' ? formData.facultyId : undefined,
            department: formData.department
        });

        setLoading(false);

        if (result.success) {
            // Redirect based on role
            if (formData.role === 'admin') {
                navigate('/dashboard');
            } else if (formData.role === 'faculty') {
                navigate('/faculty');
            } else {
                navigate(`/student/${formData.rollNumber}`);
            }
        } else {
            setError(result.error || 'Registration failed');
        }
    };

    return (
        <div className="login-wrapper">
            <h1 className="login-title">Online Attendance Management</h1>
            <div className="container" style={{ maxWidth: '450px' }}>
                <h2>Create Account</h2>

                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        name="name"
                        placeholder="Full Name *"
                        value={formData.name}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="email"
                        name="email"
                        placeholder="Email Address *"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password *"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="confirmPassword"
                        placeholder="Confirm Password *"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        required
                    />

                    <select
                        name="role"
                        value={formData.role}
                        onChange={handleChange}
                    >
                        <option value="student">Student</option>
                        <option value="faculty">Faculty</option>
                    </select>

                    {formData.role === 'student' && (
                        <input
                            type="text"
                            name="rollNumber"
                            placeholder="Roll Number *"
                            value={formData.rollNumber}
                            onChange={handleChange}
                        />
                    )}

                    {formData.role === 'faculty' && (
                        <input
                            type="text"
                            name="facultyId"
                            placeholder="Faculty ID *"
                            value={formData.facultyId}
                            onChange={handleChange}
                        />
                    )}

                    <input
                        type="text"
                        name="department"
                        placeholder="Department (optional)"
                        value={formData.department}
                        onChange={handleChange}
                    />

                    {error && (
                        <p style={{ color: '#ff6b6b', marginBottom: '10px', fontSize: '0.9rem' }}>
                            {error}
                        </p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading ? 'Creating Account...' : 'Register'}
                    </button>
                </form>

                <p style={{ marginTop: '20px', color: '#fff' }}>
                    Already have an account?{' '}
                    <Link to="/" style={{ color: '#4caf50', textDecoration: 'none' }}>
                        Login here
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
