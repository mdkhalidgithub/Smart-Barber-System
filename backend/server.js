const express = require('express');
const http = require('http');
const socketio = require('socket.io');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);
const io = socketio(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Body parser
app.use(express.json());
app.use(cors());
app.use(morgan('dev'));

// Socket.io logic
io.on('connection', (socket) => {
  console.log('New client connected', socket.id);

  socket.on('joinSalon', (salonId) => {
    socket.join(salonId);
    console.log(`Socket ${socket.id} joined salon room ${salonId}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected');
  });
});

// Export io to be used in controllers
app.set('socketio', io);

// Routes
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/salons', require('./routes/salon.routes'));
app.use('/api/queue', require('./routes/queue.routes'));
app.use('/api/admin', require('./routes/admin.routes'));
// app.use('/api/bookings', require('./routes/booking.routes'));

app.get('/', (req, res) => {
  res.send('SmartBarber API is running...');
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
