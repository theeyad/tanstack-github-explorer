import "./NotFound.css";
import { Link } from "react-router";

export default function NotFound() {
  return (
    <>
      <div className="not-found">
        <img className="w-full h-full" src="/NotFound.svg" alt="Not Found" />
      </div>
      <div className="links w-full h-9 flex items-center justify-between px-4 text-white text-xs sm:text-base">
        <Link to="/">Go back to Home</Link>
        <Link
          to="https://storyset.com/online"
          target="_blank"
          rel="noopener noreferrer"
        >
          Online illustrations by Storyset
        </Link>
      </div>
    </>
  );
}
