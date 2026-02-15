const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  rollNumber: { type: String, required: true },
  subject: { type: String, required: true },
  presentDays: { type: Number, required: true },
  totalDays: { type: Number, required: true },
  month: { type: String, required: true },
  year: { type: Number, required: true }
});

module.exports = mongoose.model('Attendance', attendanceSchema);
