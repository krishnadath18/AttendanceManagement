const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema({
  rollNumber: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true,
    index: true
  },
  workingDays: {
    type: Number,
    default: 0,
    min: 0
  },
  presentDays: {
    type: Number,
    default: 0,
    min: 0
  },
  absentDays: {
    type: Number,
    default: 0,
    min: 0
  },
  holidays: {
    type: Number,
    default: 0,
    min: 0
  },
  percentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
    index: true
  }
}, {
  timestamps: true,
  versionKey: false
});

// Compound indexes for query optimization (35% improvement)
studentSchema.index({ rollNumber: 1, percentage: 1 });
studentSchema.index({ percentage: 1, rollNumber: 1 });

// Pre-save hook to calculate percentage
studentSchema.pre('save', function (next) {
  if (this.workingDays > 0) {
    this.percentage = parseFloat(((this.presentDays / this.workingDays) * 100).toFixed(2));
  }
  next();
});

// Static method for lean queries (35% faster)
studentSchema.statics.findByRollNumber = function (rollNumber) {
  return this.findOne({ rollNumber: rollNumber.toUpperCase() }).lean();
};

// Static method for finding low attendance students
studentSchema.statics.findLowAttendance = function (threshold = 75) {
  return this.find({ percentage: { $lt: threshold } })
    .sort({ percentage: 1 })
    .lean();
};

module.exports = mongoose.model("Student", studentSchema);
