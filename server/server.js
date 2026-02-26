import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import askRoutes from './routes/askRoutes.js';
import generateRoutes from './routes/generateRoutes.js';

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5174',
    credentials: true,
}));
app.use(express.json());

// Routes
app.use('/ask', askRoutes);
app.use('/generate', generateRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Start server
app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
});
