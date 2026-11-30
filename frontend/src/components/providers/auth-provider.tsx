"use client";

import { type User, logout as apiLogout, fetchMe } from "@/lib/api";
import {
	type ReactNode,
	createContext,
	useContext,
	useEffect,
	useState,
} from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

interface AuthContextType {
	user: User | null;
	isLoading: boolean;
	login: (user: User) => void;
	logout: () => Promise<void>;
	refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
	const queryClient = useQueryClient();
	const [user, setUser] = useState<User | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	// Use TanStack Query for the user to enable invalidation
	const { data: fetchedUser, isLoading: queryLoading, refetch } = useQuery({
		queryKey: ["auth", "me"],
		queryFn: fetchMe,
		retry: false,
		staleTime: 1000 * 60 * 5, // 5 minutes
	});

	// Sync query result to state
	useEffect(() => {
		if (fetchedUser) {
			setUser(fetchedUser);
			setIsLoading(false);
		} else if (!queryLoading) {
			setUser(null);
			setIsLoading(false);
		}
	}, [fetchedUser, queryLoading]);

	const refresh = async () => {
		await refetch();
	};

	const login = (userData: User) => {
		setUser(userData);
		// Also update the query cache
		queryClient.setQueryData(["auth", "me"], userData);
	};

	const logout = async () => {
		try {
			await apiLogout();
		} catch {
			// Ignore API errors
		} finally {
			setUser(null);
			queryClient.removeQueries({ queryKey: ["auth", "me"] });
		}
	};

	return (
		<AuthContext.Provider value={{ user, isLoading, login, logout, refresh }}>
			{children}
		</AuthContext.Provider>
	);
}

export function useAuth() {
	const context = useContext(AuthContext);
	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider");
	}
	return context;
}
