import React, { useState } from 'react';
import './GlassCard.css'; // Link to external CSS file
import '../css/FacultyLogin.css'; // Link to external CSS file

const FacultyLogin = () => {
  const [facultyId, setFacultyId] = useState('');
  const [password, setPassword] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFacultySubmit = async () => {
    const formData = new FormData();
    formData.append('facultyId', facultyId);
    formData.append('password', password);
    formData.append('file', selectedFile);

    try {
      const res = await fetch('http://localhost:5000/faculty/login-upload', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      alert(data.message);
    } catch (err) {
      alert('Upload failed');
    }
  };

  return (
    <div className="faculty-login">
      <h2>Faculty Login & Upload Attendance</h2>
      <input
        type="text"
        placeholder="Faculty ID"
        value={facultyId}
        onChange={(e) => setFacultyId(e.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <input
        type="file"
        accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
        onChange={(e) => setSelectedFile(e.target.files[0])}
      />
      <button onClick={handleFacultySubmit}>Upload Attendance</button>
    </div>
  );
};

export default FacultyLogin;
