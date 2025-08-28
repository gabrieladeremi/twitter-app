import toast from 'react-hot-toast';

import { useMutation, useQueryClient } from '@tanstack/react-query';

export const useFollow = () => {
    const queryClient = useQueryClient();

    const { mutate: followUnfollow, isPending } = useMutation({
        mutationFn: async (userId) => {
            try {
                const res = await fetch(`/api/user/follow/${userId}`, {
                    method: "POST"
                });

                const data = res.json();

                if (!res.ok) {
                    throw new Error(data.error || "Something went wrong");
                }

                return data;
            } catch (error) {
                throw new Error(error)
            }
        },
        onSuccess: () => {
            toast.success("User followed successfully");

            Promise.all([
                queryClient.invalidateQueries({ queryKey: ['suggestedUsers'] }),
                queryClient.invalidateQueries({ queryKey: ['authUser'] })
            ]);

        },
        onError: (error) => {
            toast.error(error.message);
        }
    });
    return { followUnfollow, isPending };
}