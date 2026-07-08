import { userStore } from "@/stores/useUser";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";

export default function User() {
  const userName = userStore((state) => state.userName);

  const query = useQuery({
    queryKey: ["user", userName],
    queryFn: async () => {
      const response = await axios.get(
        `https://api.github.com/users/${userName}`,
      );
      return response.data;
    },
  });

  return <>{query.data ? console.log(query) : <p>Loading...</p>}</>;
}
