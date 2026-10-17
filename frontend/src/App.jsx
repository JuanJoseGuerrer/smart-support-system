import Login from "./pages/login";

export default function App() {
  // Más adelante aquí irá el enrutador (react-router) y la redirección por rol.
  return <Login onSuccess={(data) => console.log("Sesión iniciada:", data.usuario)} />;
}