const express = require('express');
const multer = require('multer');
const xlsx = require('xlsx');
const Student = require('../models/Student');
const User = require('../models/User');
const { comparePassword } = require('../utils/password');
const { authenticate, authorize, generateAccessToken } = require('../middleware/auth');

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'text/csv'
    ];
    if (allowedTypes.includes(file.mimetype) || file.originalname.match(/\.(xlsx|xls|csv)$/)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only Excel and CSV files are allowed.'));
    }
  }
});

/**
 * @route   POST /faculty/login-upload
 * @desc    Faculty login and upload attendance (legacy endpoint)
 * @access  Public (validates credentials internally)
 */
router.post('/login-upload', upload.single('file'), async (req, res) => {
  try {
    const { facultyId, password } = req.body;

    // Step 1: Authenticate Faculty using new User model with bcrypt
    let faculty = await User.findOne({ facultyId, role: 'faculty', isActive: true });

    // Fallback to old Faculty model for backward compatibility
    if (!faculty) {
      const OldFaculty = require('../models/Faculty');
      const oldFaculty = await OldFaculty.findOne({ facultyId });
      if (oldFaculty && oldFaculty.password === password) {
        // Old plain-text password match - allow but warn
        console.warn('⚠️ Faculty using old plain-text password. Please migrate to new system.');
      } else {
        return res.status(401).json({
          success: false,
          message: 'Invalid Faculty ID or Password'
        });
      }
    } else {
      // New bcrypt password verification
      const isPasswordValid = await comparePassword(password, faculty.password);
      if (!isPasswordValid) {
        return res.status(401).json({
          success: false,
          message: 'Invalid Faculty ID or Password'
        });
      }
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    // Step 2: Parse the file
    const workbook = xlsx.read(req.file.buffer, { type: 'buffer' });
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const data = xlsx.utils.sheet_to_json(sheet, { defval: 0 });

    let successCount = 0;
    let errorCount = 0;

    for (let entry of data) {
      try {
        const rollNumber = entry.rollNumber?.toString().trim().toUpperCase();
        const workingDays = Number(entry.workingDays);
        const presentDays = Number(entry.presentDays);
        const absentDays = Number(entry.absentDays);
        const holidays = Number(entry.holidays);
        const percentage = ((presentDays / workingDays) * 100).toFixed(2);

        if (!rollNumber || isNaN(workingDays) || isNaN(presentDays)) {
          errorCount++;
          continue;
        }

        await Student.findOneAndUpdate(
          { rollNumber },
          { rollNumber, workingDays, presentDays, absentDays, holidays, percentage: parseFloat(percentage) },
          { upsert: true }
        );
        successCount++;
      } catch (err) {
        errorCount++;
      }
    }

    res.status(200).json({
      success: true,
      message: `✅ File uploaded and attendance saved!`,
      data: {
        processed: successCount,
        errors: errorCount
      }
    });
  } catch (error) {
    console.error('❌ Error:', error);
    res.status(500).json({
      success: false,
      message: 'Upload failed due to server error'
    });
  }
});

/**
 * @route   GET /faculty/students
 * @desc    Get students for faculty's classes
 * @access  Private (Faculty only)
 */
router.get('/students', authenticate, authorize('faculty', 'admin'), async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const [students, total] = await Promise.all([
      Student.find()
        .sort({ rollNumber: 1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Student.countDocuments()
    ]);

    res.json({
      success: true,
      data: {
        students,
        pagination: {
          currentPage: page,
          totalPages: Math.ceil(total / limit),
          totalItems: total
        }
      }
    });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching students'
    });
  }
});

/**
 * @route   POST /faculty/attendance/mark
 * @desc    Mark real-time attendance for students
 * @access  Private (Faculty only)
 */
router.post('/attendance/mark', authenticate, authorize('faculty', 'admin'), async (req, res) => {
  try {
    const { rollNumbers, date, subject } = req.body;

    if (!rollNumbers || !Array.isArray(rollNumbers) || rollNumbers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Roll numbers array is required'
      });
    }

    const results = {
      marked: [],
      notFound: []
    };

    for (const rollNumber of rollNumbers) {
      const student = await Student.findOne({
        rollNumber: rollNumber.trim().toUpperCase()
      });

      if (student) {
        // Increment present days and working days
        student.presentDays = (student.presentDays || 0) + 1;
        student.workingDays = (student.workingDays || 0) + 1;
        student.percentage = ((student.presentDays / student.workingDays) * 100).toFixed(2);
        await student.save();
        results.marked.push(rollNumber);
      } else {
        results.notFound.push(rollNumber);
      }
    }

    res.json({
      success: true,
      message: `Attendance marked for ${results.marked.length} students`,
      data: results
    });
  } catch (error) {
    console.error('Mark attendance error:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking attendance'
    });
  }
});

module.exports = router;
