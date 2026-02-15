const express = require('express');
const multer = require('multer');
const csvParser = require('csv-parser');
const fs = require('fs');
const path = require('path');
const router = express.Router();
const Student = require('../models/Student');

const upload = multer({ dest: 'uploads/' });

router.post('/upload', upload.single('file'), async (req, res) => {
  const filePath = req.file.path;
  const results = [];

  fs.createReadStream(filePath)
    .pipe(csvParser())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
      try {
        for (let i = 0; i < results.length; i++) {
          const {
            rollNumber,
            workingDays,
            presentDays,
            absentDays,
            holidays
          } = results[i];

          await Student.findOneAndUpdate(
            { rollNumber: rollNumber.trim().toUpperCase() },
            {
              rollNumber: rollNumber.trim().toUpperCase(),
              workingDays: parseInt(workingDays),
              presentDays: parseInt(presentDays),
              absentDays: parseInt(absentDays),
              holidays: parseInt(holidays)
            },
            { upsert: true }
          );
        }

        fs.unlinkSync(filePath); // Clean up temp file
        res.send("✅ File uploaded and data saved");
      } catch (err) {
        console.error("Error during upload:", err);
        res.status(500).send("❌ Error processing file");
      }
    });
});

module.exports = router;
