import express from 'express';
import dotevn from 'dotenv';

import authRoutes from './routes/auth.routes.js';
import connectMongoDB from './db/connection.js';

dotevn.config();

const app = express();

const PORT = process.env.PORT || 8000

app.use("/api/auth", authRoutes);

app.get("/", (req, res) => {
    res.send('Server is running');
});

app.listen(PORT, () => {
    console.log(`Server running on port: ${PORT}`);
    connectMongoDB();    
})