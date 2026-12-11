const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const mongoose = require('mongoose');

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint (for testing server is running)
app.get('/', (req, res) => {
    res.json({ message: 'Event Booking API is running!' });
});

// Root API endpoint
app.get('/api', (req, res) => {
    res.json({ 
        message: 'Event Booking API',
        endpoints: {
            auth: '/api/auth',
            events: '/api/events',
            bookings: '/api/bookings'
        }
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ message: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({ message: 'Route not found' });
});

// Connect to MongoDB and start server
const startServer = async () => {
    try {
        const PORT = process.env.PORT || 5000;
        const MONGODB_URI = process.env.DATABASE_URL || 'mongodb://localhost:27017/eventbooking';
        
        await mongoose.connect(MONGODB_URI);
        console.log('Connected to MongoDB');
        
        app.listen(PORT, () => {
            console.log('Server running on port', PORT);
        });
    } catch (error) {
        console.error('Connection error:', error);
    }
};

startServer();

module.exports = app;
