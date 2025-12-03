const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ MongoDB connected successfully'))
  .catch((err) => console.error('❌ MongoDB connection error:', err));

// Attendee Schema
const attendeeSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: true,
    unique: true,
    trim: true
  },
  addedAt: { 
    type: Date, 
    default: Date.now 
  }
});

const Attendee = mongoose.model('Attendee', attendeeSchema);

// Routes
// Get all attendees
app.get('/api/attendees', async (req, res) => {
  try {
    const attendees = await Attendee.find().sort({ addedAt: 1 });
    res.json(attendees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add new attendee
app.post('/api/attendees', async (req, res) => {
  try {
    const { name } = req.body;
    
    if (!name || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required' });
    }
    
    // Check if name already exists
    const existing = await Attendee.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ error: 'Name already exists' });
    }
    
    const attendee = new Attendee({ name: name.trim() });
    await attendee.save();
    res.status(201).json(attendee);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete attendee
app.delete('/api/attendees/:id', async (req, res) => {
  try {
    const attendee = await Attendee.findByIdAndDelete(req.params.id);
    if (!attendee) {
      return res.status(404).json({ error: 'Attendee not found' });
    }
    res.json({ message: 'Attendee removed successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});