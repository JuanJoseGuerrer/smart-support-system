import express from 'express';
import cors from 'cors';
import 'dotenv/config'; 
import { connectDB } from './config/db.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

// Conectar a MongoDB Atlas
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());

// Rutas principales
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
