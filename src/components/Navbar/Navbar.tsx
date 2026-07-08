import "./Navbar.css"
import { Link } from "react-router";

export default function Navbar() {
  return (
    <nav className="bg-[#010409] w-full h-16 flex items-center px-4 text-white">
      <div className="logo">
        <Link to="/">
          <img
            className="text-white w-8 h-8 cursor-pointer"
            src="/query-svgrepo-com.svg"
            alt="Logo"
          />
        </Link>
      </div>
    </nav>
  );
}
