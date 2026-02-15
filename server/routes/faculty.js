const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const Student = require('../models/Student'); // Adjust path based on your project
const router = express.Router();

// Set up multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ storage: storage });

router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet);

    for (let entry of data) {
      const { rollNumber, workingDays, presentDays, absentDays, holidays } = entry;
      const percentage = ((presentDays / workingDays) * 100).toFixed(2);

      await Student.findOneAndUpdate(
        { rollNumber },
        { rollNumber, workingDays, presentDays, absentDays, holidays, percentage },
        { upsert: true }
      );
    }

    res.status(200).json({ message: 'Attendance uploaded and processed successfully' });

  } catch (error) {
    console.error("❌ Upload error:", error);
    res.status(500).json({ message: 'Error processing file', error: error.message });
  }
});

module.exports = router;
