const express = require('express');
const mongoose = require('mongoose');
const crypto = require('crypto');
const EmiCalculation = require('../models/EmiCalculation');
const { calculateEmi } = require('../utils/calculateEmi');

const router = express.Router();

// In-memory fallback store used only when MongoDB is not connected
const memoryHistory = [];

function isMongoConnected() {
  return mongoose.connection.readyState === 1;
}

// POST /api/emi/calculate — compute EMI on server
router.post('/calculate', (req, res) => {
  try {
    const result = calculateEmi(req.body || {});
    return res.json(result);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// GET /api/emi/history — fetch saved calculations
router.get('/history', async (req, res) => {
  try {
    if (isMongoConnected()) {
      const items = await EmiCalculation.find().sort({ createdAt: -1 }).limit(20).lean();
      return res.json({ storage: 'mongodb', items });
    }
    return res.json({ storage: 'memory', items: memoryHistory });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to load calculation history.' });
  }
});

// POST /api/emi/history — save a calculation scenario
router.post('/history', async (req, res) => {
  try {
    const computed = calculateEmi(req.body || {});
    const rawLabel = typeof req.body?.label === 'string' ? req.body.label.trim() : '';
    const label = rawLabel ? rawLabel.slice(0, 80) : 'Loan Scenario';

    if (isMongoConnected()) {
      const saved = await EmiCalculation.create({ label, ...computed });
      return res.status(201).json({ storage: 'mongodb', item: saved });
    }

    const item = {
      _id: crypto.randomUUID(),
      label,
      ...computed,
      createdAt: new Date().toISOString(),
    };
    memoryHistory.unshift(item);
    if (memoryHistory.length > 20) {
      memoryHistory.pop();
    }
    return res.status(201).json({ storage: 'memory', item });
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }
});

// DELETE /api/emi/history/:id — remove a saved calculation
router.delete('/history/:id', async (req, res) => {
  const { id } = req.params;
  try {
    if (isMongoConnected()) {
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ error: 'Invalid calculation ID.' });
      }
      const deleted = await EmiCalculation.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ error: 'Calculation not found.' });
      }
      return res.json({ deleted: true, id });
    }

    const idx = memoryHistory.findIndex((item) => item._id === id);
    if (idx === -1) {
      return res.status(404).json({ error: 'Calculation not found.' });
    }
    memoryHistory.splice(idx, 1);
    return res.json({ deleted: true, id });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to delete calculation.' });
  }
});

module.exports = router;
