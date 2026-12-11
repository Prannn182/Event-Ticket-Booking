const Event = require('../models/event');
const Booking = require('../models/booking');

// Create a new event
exports.createEvent = async (req, res) => {
    try {
        // Add seatsAvailable as totalSeats initially
        const eventData = {
            ...req.body,
            seatsAvailable: req.body.totalSeats,
            createdAt: new Date()
        };
        
        const event = await Event.create(eventData);
        res.status(201).json(event);
    } catch (error) {
        // Handle duplicate event code
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Event code already exists' });
        }
        res.status(400).json({ message: error.message });
    }
};

// Get all upcoming events
exports.getEvents = async (req, res) => {
    try {
        // Only show events that haven't started yet
        const now = new Date();
        const events = await Event.find({ dateTime: { $gt: now } })
            .sort({ dateTime: 1 })
            .lean();
        
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Search and filter events
exports.searchEvents = async (req, res) => {
    try {
        const now = new Date();
        
        // Build query object from request parameters
        const query = { dateTime: { $gt: now } };
        
        // Add search filters
        if (req.query.name) {
            query.name = { $regex: req.query.name, $options: 'i' };
        }
        if (req.query.venue) {
            query.venue = { $regex: req.query.venue, $options: 'i' };
        }
        if (req.query.category) {
            query.category = req.query.category;
        }
        if (req.query.minPrice || req.query.maxPrice) {
            query.ticketPrice = {};
            if (req.query.minPrice) query.ticketPrice.$gte = Number(req.query.minPrice);
            if (req.query.maxPrice) query.ticketPrice.$lte = Number(req.query.maxPrice);
        }
        if (req.query.startDate || req.query.endDate) {
            query.dateTime = { ...query.dateTime };
            if (req.query.startDate) query.dateTime.$gte = new Date(req.query.startDate);
            if (req.query.endDate) query.dateTime.$lte = new Date(req.query.endDate);
        }
        
        const events = await Event.find(query)
            .sort({ dateTime: 1 })
            .lean();
        
        res.json(events);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get single event
exports.getEvent = async (req, res) => {
    try {
        const event = await Event.findById(req.params.id).lean();
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        // Check if event is in the past
        if (new Date(event.dateTime) < new Date()) {
            return res.status(400).json({ message: 'Event has already passed' });
        }
        
        res.json(event);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update event
exports.updateEvent = async (req, res) => {
    try {
        const event = await Event.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true }
        );
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        res.json(event);
    } catch (error) {
        // Handle duplicate event code on update
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Event code already exists' });
        }
        res.status(400).json({ message: error.message });
    }
};

// Delete event
exports.deleteEvent = async (req, res) => {
    try {
        // Check for bookings before deleting
        const bookingCount = await Booking.countDocuments({ event: req.params.id });
        if (bookingCount > 0) {
            return res.status(400).json({ message: 'Cannot delete event with existing bookings' });
        }
        
        const event = await Event.findByIdAndDelete(req.params.id);
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Add seats to existing event
exports.addSeats = async (req, res) => {
    try {
        const event = await Event.findByIdAndUpdate(
            req.params.id,
            { 
                $inc: { 
                    seatsAvailable: req.body.seats, 
                    totalSeats: req.body.seats 
                },
            },
            { new: true }
        );
        
        if (!event) {
            return res.status(404).json({ message: 'Event not found' });
        }
        
        res.json(event);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

module.exports = {
    createEvent: exports.createEvent,
    getEvents: exports.getEvents,
    searchEvents: exports.searchEvents,
    getEvent: exports.getEvent,
    updateEvent: exports.updateEvent,
    deleteEvent: exports.deleteEvent,
    addSeats: exports.addSeats
};