
import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";

export default function VerificarCorreo() {
  const { token } = useParams();
  const [estado, setEstado] = useState("verificando");
  const [mensaje, setMensaje] = useState("");
  const solicitudRealizada = useRef(false);

  useEffect(() => {
    if (solicitudRealizada.current) return;

    solicitudRealizada.current = true;

    const verificar = async () => {
      try {
        const respuesta = await fetch(
          `http://localhost:5000/api/auth/verificar-correo/${token}`
        );

        const datos = await respuesta.json();

        if (!respuesta.ok) {
          throw new Error(datos.mensaje || "No se pudo verificar el correo.");
        }

        setEstado("exitoso");
        setMensaje(datos.mensaje);

      } catch (error) {
        setEstado("error");
        setMensaje(error.message);
      }
    };

    verificar();
  }, [token]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">

        {estado === "verificando" && (
          <>
            <div className="mx-auto mb-5 h-12 w-12 animate-spin rounded-full border-4 border-slate-200 border-t-teal-600" />
            <h1 className="text-xl font-bold text-slate-800">
              Verificando tu correo...
            </h1>
            <p className="mt-2 text-slate-500">
              Estamos activando tu cuenta.
            </p>
          </>
        )}

        {estado === "exitoso" && (
          <>
            <div className="mb-4 text-5xl text-green-600">✓</div>
            <h1 className="text-2xl font-bold text-slate-800">
              ¡Correo verificado!
            </h1>
            <p className="mt-3 text-slate-600">{mensaje}</p>
            <Link
              to="/login"
              className="mt-6 inline-block rounded-lg bg-teal-600 px-6 py-3 font-semibold text-white hover:bg-teal-700"
            >
              Ir a iniciar sesión
            </Link>
          </>
        )}

        {estado === "error" && (
          <>
            <div className="mb-4 text-5xl text-red-500">✕</div>
            <h1 className="text-2xl font-bold text-slate-800">
              No se pudo verificar
            </h1>
            <p className="mt-3 text-slate-600">{mensaje}</p>
            <Link
              to="/login"
              className="mt-6 inline-block rounded-lg bg-slate-700 px-6 py-3 font-semibold text-white hover:bg-slate-800"
            >
              Ir a iniciar sesión
            </Link>
          </>
        )}

      </div>
    </div>
  );
}
