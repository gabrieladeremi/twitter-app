import { useQuery } from "@tanstack/react-query";

export const suggestedUser = () => {
    return useQuery({
        queryKey: ["suggestedUsers"],
        queryFn: async () => {
            try {
                const res = await fetch("/api/user/suggested");

                const data = await res.json();

                if (!res.ok) {
                    throw new Error(data.error || "Something went wrong");
                }

                return data;

            } catch (error) {
                throw new Error(error.message);
            }
        }
    });
};