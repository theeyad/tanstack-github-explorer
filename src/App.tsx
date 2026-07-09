import "./App.css";
import { Route, Routes } from "react-router";
import Home from "./pages/Home.tsx";
import User from "./pages/User.tsx";
import Repos from "./pages/Repos.tsx";
import NotFound from "./pages/NotFound.tsx";
import Navbar from "./components/Header/Header.tsx";

function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/user/:username" element={<User />} />
        <Route path="/user/:username/repos/" element={<Repos />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
