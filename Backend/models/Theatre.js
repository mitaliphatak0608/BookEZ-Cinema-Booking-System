const mongoose = require('mongoose');

const TheatreSchema = new mongoose.Schema({
  theatre_name: { type: String, required: true }, // [cite: 210]
  location: { type: String, required: true },      // [cite: 210]
  total_screens: { type: Number, required: true }  // [cite: 210]
}, { timestamps: true });

module.exports = mongoose.model('Theatre', TheatreSchema);