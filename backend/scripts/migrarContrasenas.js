
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import dotenv from 'dotenv';

dotenv.config();

const migrarContrasenas = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log('Conectado a MongoDB');

    const usuarios = await User.find({})
      .select('_id contrasena')
      .lean();

    let actualizados = 0;
    let omitidos = 0;

    for (const usuario of usuarios) {

      // Verificar que exista una contraseña válida
      if (
        typeof usuario.contrasena !== 'string' ||
        usuario.contrasena.length === 0
      ) {
        console.log(`Usuario ${usuario._id}: contraseña vacía o inválida.`);
        omitidos++;
        continue;
      }

      // Evitar encriptar nuevamente contraseñas que ya tienen hash bcrypt
      if (/^\$2[aby]\$\d{2}\$/.test(usuario.contrasena)) {
        omitidos++;
        continue;
      }

      // Generar el hash de la contraseña
      const hash = await bcrypt.hash(usuario.contrasena, 10);

      // Actualizar únicamente el campo contraseña
      await User.collection.updateOne(
        { _id: usuario._id },
        { $set: { contrasena: hash } }
      );

      actualizados++;

      console.log(`Usuario ${usuario._id}: contraseña actualizada.`);
    }

    console.log('\nMigración finalizada.');
    console.log(`Usuarios actualizados: ${actualizados}`);
    console.log(`Usuarios omitidos: ${omitidos}`);

  } catch (error) {
    console.error('Error durante la migración:', error);

  } finally {
    await mongoose.disconnect();
    console.log('Conexión cerrada');
  }
};

migrarContrasenas();
