import React, { useState } from 'react';
import './GlassCard.css'; // Link to external CSS file
import '../css/StudentView.css'; // Link to external CSS file
const StudentView = () => {
  const [rollNumber, setRollNumber] = useState('');
  const [attendance, setAttendance] = useState(null);

  const handleSubmit = async () => {
    try {
      const response = await fetch(`http://localhost:5000/student/${rollNumber.trim().toUpperCase()}`);
      if (!response.ok) throw new Error("Student not found");
      const data = await response.json();
      setAttendance(data); // show the attendance
    } catch (err) {
      alert("Student not found or error fetching data");
    }
  };

  return (
    <div>
      <h2>Student Attendance View</h2>
      <input
        type="text"
        placeholder="Enter Roll Number"
        value={rollNumber}
        onChange={(e) => setRollNumber(e.target.value)}
      />
      <button onClick={handleSubmit}>Submit</button>

      {attendance && (
       <div className='attendance-card'>
          <h5>Attendance Details</h5>
          <p><strong>Roll Number: </strong>{attendance.rollNumber}</p>
          <p><strong>Working Days:</strong> {attendance.workingDays}</p>
          <p><strong>Present Days:</strong> {attendance.presentDays}</p>
          <p><strong>Absent Days:</strong> {attendance.absentDays}</p>
          <p><strong>Holidays:</strong> {attendance.holidays}</p>
          <p><strong>Percentage:</strong> {attendance.percentage}%</p>
        </div>
      )}
    </div>
  );
};

export default StudentView;
