import { api } from "@/lib/api/client";

/** The addresses on your brands whose invitation hasn't been taken up yet, lower-cased. */
export const waitingMembers = () => api<{ waiting: string[] }>("/brands/waiting-members/").then((r) => r.waiting);
