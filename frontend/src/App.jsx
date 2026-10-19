import Header from "./components/Header";
import Login from "./pages/login";
import Banner from "./components/Banner";
import Information from "./components/Information";
import Footer from "./components/Footer";

export default function App() {
  // Más adelante aquí irá el enrutador (react-router) y la redirección por rol.
  //return <Login onSuccess={(data) => console.log("Sesión iniciada:", data.usuario)} />;
  return <HomePage />;
}

function HomePage() {
  return (<>
    <Header />
    <Banner />
    <Information />
    <Footer />
  </>);
}
