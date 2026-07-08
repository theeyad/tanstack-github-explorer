import "./Home.css";
import { userStore } from "../stores/useUser";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

export default function Home() {
  const [showAlert, setShowAlert] = useState(false);
  const timeoutRef = useRef<number | null>(null);

  const userName = userStore((state) => state.userName);
  const setUserName = userStore((state) => state.setUserName);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const navigate = useNavigate();

  return (
    <div className="home flex flex-col items-center justify-center gap-4">
      <h1 className="text-2xl sm:text-3xl font-bold text-white">
        Search GitHub Users
      </h1>
      <form
        className=" flex flex-col items-center justify-center gap-4 sm:flex-row"
        method="post"
        onSubmit={(e) => e.preventDefault()}
      >
        <input
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
          id="username"
          type="text"
          name="username"
          autoComplete="username"
          placeholder="Enter username"
          className="border border-gray-300 rounded h-10 sm:h-full px-2 text-white focus:outline-none"
        />
        <button
          onClick={() => {
            if (userName.trim() !== "") {
              setShowAlert(false);
              if (timeoutRef.current !== null) {
                window.clearTimeout(timeoutRef.current);
              }

              navigate(`/user/${userName}`);
            } else {
              if (timeoutRef.current !== null) {
                window.clearTimeout(timeoutRef.current);
              }
              setShowAlert(true);
              timeoutRef.current = window.setTimeout(() => {
                setShowAlert(false);
              }, 3000);

              setUserName("");
            }
          }}
          type="submit"
          className="bg-[#3d444d] text-white rounded px-4 py-2 ml-2 cursor-pointer hover:bg-[#4b5563] transition-colors duration-300"
        >
          Search
        </button>
      </form>
      {showAlert ? (
        <Alert className="absolute top-20 w-65 sm:w-100 md:w-150 text-center bg-[#171717] border border-white text-white mt-4">
          <AlertTitle>Invalid Input</AlertTitle>
          <AlertDescription className="text-white">
            Please enter a valid GitHub username.
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
