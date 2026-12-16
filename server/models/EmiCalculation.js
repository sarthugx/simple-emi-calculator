const mongoose = require('mongoose');

const emiCalculationSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      trim: true,
      maxlength: 80,
      default: 'Loan Scenario',
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    rate: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    tenureValue: {
      type: Number,
      required: true,
      min: 1,
    },
    tenureUnit: {
      type: String,
      enum: ['years', 'months'],
      default: 'years',
    },
    tenureMonths: {
      type: Number,
      required: true,
      min: 1,
    },
    monthlyEmi: {
      type: Number,
      required: true,
    },
    totalInterest: {
      type: Number,
      required: true,
    },
    totalPayable: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('EmiCalculation', emiCalculationSchema);
