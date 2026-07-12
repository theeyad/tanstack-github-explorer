import "./App.css";
import { Route, Routes } from "react-router";
import Home from "./pages/Home.tsx";
import User from "./pages/User.tsx";
import Repo from "./pages/Repo.tsx";
import NotFound from "./pages/NotFound.tsx";
import Header from "./components/Header/Header.tsx";

function App() {

  return (
    <>
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/user/:username" element={<User />} />
        <Route path="/user/:username/repo/:repoName" element={<Repo />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

export default App;
