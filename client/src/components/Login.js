import React, { useState, useEffect } from "react";
import "./Login.css";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Login = () => {
  const [role, setRole] = useState("");
  const [input, setInput] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { login, isAuthenticated, user } = useAuth();

  useEffect(() => {
    document.title = "Online Attendance Management";

    // Redirect if already authenticated
    if (isAuthenticated && user) {
      if (user.role === 'admin') {
        navigate('/dashboard');
      } else if (user.role === 'faculty') {
        navigate('/faculty');
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async () => {
    setError("");
    setLoading(true);

    try {
      if (role === "student") {
        // Student: just redirect to view attendance (no auth required)
        const rollNumber = input.trim().toUpperCase();
        if (!rollNumber) {
          setError("Please enter your roll number");
          setLoading(false);
          return;
        }
        navigate(`/student/${rollNumber}`);
      } else if (role === "faculty" || role === "admin") {
        // Faculty/Admin: use JWT authentication
        if (!email || !password) {
          setError("Please enter email and password");
          setLoading(false);
          return;
        }

        const result = await login(email, password);

        if (result.success) {
          // Handle faculty with file upload
          if (role === "faculty" && selectedFile) {
            const formData = new FormData();
            formData.append("facultyId", input.trim());
            formData.append("password", password);
            formData.append("file", selectedFile);

            await fetch("http://localhost:5000/faculty/login-upload", {
              method: "POST",
              body: formData,
            });
          }

          // Redirect based on role
          if (result.data.user.role === 'admin') {
            navigate('/dashboard');
          } else {
            navigate('/faculty');
          }
        } else {
          setError(result.error || "Login failed");
        }
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    }

    setLoading(false);
  };

  return (
    <div className="login-wrapper">
      <h1 className="login-title">Online Attendance Management</h1>
      <div className="container">
        <h2>Login</h2>

        <select onChange={(e) => { setRole(e.target.value); setError(""); }} value={role}>
          <option value="">Select Role</option>
          <option value="student">Student</option>
          <option value="faculty">Faculty</option>
          <option value="admin">Admin</option>
        </select>

        {role === "student" && (
          <input
            type="text"
            placeholder="Enter Roll Number"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
        )}

        {(role === "faculty" || role === "admin") && (
          <>
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {role === "faculty" && (
              <>
                <input
                  type="text"
                  placeholder="Faculty ID (for file upload)"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <input
                  type="file"
                  accept=".csv, .xlsx"
                  onChange={(e) => setSelectedFile(e.target.files[0])}
                />
              </>
            )}
          </>
        )}

        {error && (
          <p style={{ color: '#ff6b6b', marginBottom: '10px', fontSize: '0.9rem' }}>
            {error}
          </p>
        )}

        {role && (
          <button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Please wait...' : 'Submit'}
          </button>
        )}

        <p style={{ marginTop: '20px', color: '#fff', fontSize: '0.9rem' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: '#4caf50', textDecoration: 'none' }}>
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
