// client/src/components/FacultyUpload.jsx
import React, { useState } from 'react';
import './GlassCard.css'; // Link to external CSS file
import '../css/FacultyUpload.css'; // Link to external CSS file
 // Import centralized API function
import axios from 'axios';
function FacultyUpload() {
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Please select a file");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post("http://localhost:5000/api/faculty/upload", formData);
      setSuccess(response.data.message);
      setError('');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Upload failed. Please check the file format and try again.");
    }
  };

  return (
    <div>
      <h2>Upload Attendance Sheet</h2>
      <input type="file" onChange={handleFileChange} />
      <button onClick={handleSubmit}>Upload</button>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>{success}</p>}
    </div>
  );
}

export default FacultyUpload;
