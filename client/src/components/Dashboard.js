import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './GlassCard.css';

const Dashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('overview');
    const [pagination, setPagination] = useState({ currentPage: 1, totalPages: 1 });

    const { user, authFetch, logout } = useAuth();
    const navigate = useNavigate();

    const fetchDashboard = useCallback(async () => {
        try {
            const response = await authFetch('/admin/dashboard');
            const data = await response.json();

            if (data.success) {
                setDashboardData(data.data);
            } else {
                setError(data.message);
            }
        } catch (err) {
            setError('Failed to fetch dashboard data');
        }
    }, [authFetch]);

    const fetchStudents = useCallback(async (page = 1) => {
        try {
            const response = await authFetch(`/admin/students?page=${page}&limit=10`);
            const data = await response.json();

            if (data.success) {
                setStudents(data.data.students);
                setPagination(data.data.pagination);
            }
        } catch (err) {
            console.error('Failed to fetch students:', err);
        }
    }, [authFetch]);

    useEffect(() => {
        const loadData = async () => {
            setLoading(true);
            await Promise.all([fetchDashboard(), fetchStudents()]);
            setLoading(false);
        };
        loadData();
    }, [fetchDashboard, fetchStudents]);

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    if (loading) {
        return (
            <div className="dashboard-loading">
                <div className="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-container">
            <style>{`
        .dashboard-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
          padding: 20px;
          color: #fff;
        }
        .dashboard-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          padding: 20px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 15px;
          backdrop-filter: blur(10px);
        }
        .dashboard-header h1 {
          margin: 0;
          font-size: 1.8rem;
        }
        .user-info {
          display: flex;
          align-items: center;
          gap: 15px;
        }
        .logout-btn {
          padding: 10px 20px;
          background: #e74c3c;
          border: none;
          border-radius: 8px;
          color: white;
          cursor: pointer;
          transition: background 0.3s;
        }
        .logout-btn:hover {
          background: #c0392b;
        }
        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 30px;
        }
        .stat-card {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 15px;
          padding: 25px;
          backdrop-filter: blur(10px);
          transition: transform 0.3s, box-shadow 0.3s;
        }
        .stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
        }
        .stat-card h3 {
          margin: 0 0 10px 0;
          color: rgba(255, 255, 255, 0.7);
          font-size: 0.9rem;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
        .stat-value {
          font-size: 2.5rem;
          font-weight: bold;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .tabs {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }
        .tab-btn {
          padding: 12px 24px;
          background: rgba(255, 255, 255, 0.1);
          border: none;
          border-radius: 8px;
          color: white;
          cursor: pointer;
          transition: all 0.3s;
        }
        .tab-btn.active {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        .tab-btn:hover:not(.active) {
          background: rgba(255, 255, 255, 0.2);
        }
        .students-table {
          width: 100%;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 15px;
          overflow: hidden;
          backdrop-filter: blur(10px);
        }
        .students-table table {
          width: 100%;
          border-collapse: collapse;
        }
        .students-table th,
        .students-table td {
          padding: 15px;
          text-align: left;
          border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .students-table th {
          background: rgba(0, 0, 0, 0.2);
          font-weight: 600;
          text-transform: uppercase;
          font-size: 0.85rem;
          letter-spacing: 1px;
        }
        .students-table tr:hover {
          background: rgba(255, 255, 255, 0.05);
        }
        .attendance-badge {
          padding: 5px 12px;
          border-radius: 20px;
          font-size: 0.85rem;
          font-weight: 600;
        }
        .attendance-badge.good {
          background: rgba(46, 213, 115, 0.2);
          color: #2ed573;
        }
        .attendance-badge.warning {
          background: rgba(255, 193, 7, 0.2);
          color: #ffc107;
        }
        .attendance-badge.critical {
          background: rgba(255, 71, 87, 0.2);
          color: #ff4757;
        }
        .pagination {
          display: flex;
          justify-content: center;
          gap: 10px;
          margin-top: 20px;
        }
        .pagination button {
          padding: 8px 16px;
          background: rgba(255, 255, 255, 0.1);
          border: none;
          border-radius: 5px;
          color: white;
          cursor: pointer;
        }
        .pagination button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .dashboard-loading {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
          background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
          color: white;
        }
        .spinner {
          width: 50px;
          height: 50px;
          border: 4px solid rgba(255, 255, 255, 0.3);
          border-radius: 50%;
          border-top-color: #667eea;
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        .error-message {
          background: rgba(255, 71, 87, 0.2);
          color: #ff4757;
          padding: 15px;
          border-radius: 8px;
          margin-bottom: 20px;
        }
      `}</style>

            <header className="dashboard-header">
                <h1>📊 Admin Dashboard</h1>
                <div className="user-info">
                    <span>Welcome, {user?.name}</span>
                    <button className="logout-btn" onClick={handleLogout}>Logout</button>
                </div>
            </header>

            {error && <div className="error-message">{error}</div>}

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>Total Students</h3>
                    <div className="stat-value">{dashboardData?.totalStudents || 0}</div>
                </div>
                <div className="stat-card">
                    <h3>Total Faculty</h3>
                    <div className="stat-value">{dashboardData?.totalFaculty || 0}</div>
                </div>
                <div className="stat-card">
                    <h3>Average Attendance</h3>
                    <div className="stat-value">{dashboardData?.averageAttendance || 0}%</div>
                </div>
                <div className="stat-card">
                    <h3>Total Users</h3>
                    <div className="stat-value">{dashboardData?.totalUsers || 0}</div>
                </div>
            </div>

            <div className="tabs">
                <button
                    className={`tab-btn ${activeTab === 'overview' ? 'active' : ''}`}
                    onClick={() => setActiveTab('overview')}
                >
                    Overview
                </button>
                <button
                    className={`tab-btn ${activeTab === 'students' ? 'active' : ''}`}
                    onClick={() => setActiveTab('students')}
                >
                    Students
                </button>
            </div>

            {activeTab === 'students' && (
                <div className="students-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Roll Number</th>
                                <th>Working Days</th>
                                <th>Present</th>
                                <th>Absent</th>
                                <th>Attendance %</th>
                            </tr>
                        </thead>
                        <tbody>
                            {students.map((student) => (
                                <tr key={student._id}>
                                    <td>{student.rollNumber}</td>
                                    <td>{student.workingDays}</td>
                                    <td>{student.presentDays}</td>
                                    <td>{student.absentDays}</td>
                                    <td>
                                        <span className={`attendance-badge ${student.percentage >= 75 ? 'good' :
                                                student.percentage >= 50 ? 'warning' : 'critical'
                                            }`}>
                                            {student.percentage || 0}%
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {students.length === 0 && (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '30px' }}>
                                        No students found
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>

                    <div className="pagination">
                        <button
                            disabled={!pagination.hasPrevPage}
                            onClick={() => fetchStudents(pagination.currentPage - 1)}
                        >
                            Previous
                        </button>
                        <span>Page {pagination.currentPage} of {pagination.totalPages}</span>
                        <button
                            disabled={!pagination.hasNextPage}
                            onClick={() => fetchStudents(pagination.currentPage + 1)}
                        >
                            Next
                        </button>
                    </div>
                </div>
            )}

            {activeTab === 'overview' && dashboardData?.attendanceSummary && (
                <div className="stats-grid">
                    <div className="stat-card">
                        <h3>Total Present Days</h3>
                        <div className="stat-value">{dashboardData.attendanceSummary.totalPresent}</div>
                    </div>
                    <div className="stat-card">
                        <h3>Total Absent Days</h3>
                        <div className="stat-value">{dashboardData.attendanceSummary.totalAbsent}</div>
                    </div>
                    <div className="stat-card">
                        <h3>Total Working Days</h3>
                        <div className="stat-value">{dashboardData.attendanceSummary.totalWorkingDays}</div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
