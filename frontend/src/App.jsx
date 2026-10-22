import Login from "./pages/Login";
import Home from "./pages/Home";
import { Routes, Route } from "react-router"; 

export default function App() {
  return (
    <Routes>
      <Route index element={<Home />} />
      <Route path="login" element={<Login />} />
    </Routes>
  );
}
