
import express from "express";
import { obtenerUsuarios } from "../controllers/adminController.js";
import { verificarToken } from '../middleware/authMiddleware.js';
import { verificarRol } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.get(
  "/usuarios",
  verificarToken,
  verificarRol("Administrador"),
  obtenerUsuarios
);

export default router;
