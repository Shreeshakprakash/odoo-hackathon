const express = require('express');
const cors = require('cors');
const db = require('./db');
const authRoutes = require('./routes/auth');

const authRoutes = require('./routes/auth');
const driverRoutes = require('./routes/driver');

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);

app.use('/api/auth', authRoutes);
app.use('/api/drivers', driverRoutes);

app.get('/', (req, res) => {
    res.send('TransitOps Backend Running');
});

const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});