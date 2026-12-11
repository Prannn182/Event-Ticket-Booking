const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
    eventCode: { type: String, required: true, unique: true, uppercase: true },
    name: { type: String, required: true },
    venue: { type: String, required: true },
    category: { 
        type: String, 
        enum: ['concert', 'conference', 'sports', 'theatre', 'dance', 'other'], 
        required: true 
    },
    dateTime: { type: Date, required: true },
    ticketPrice: { type: Number, required: true, min: 0 },
    seatsAvailable: { type: Number, required: true, min: 0 },
    totalSeats: { type: Number, required: true, min: 0 },
    description: { type: String },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', EventSchema);