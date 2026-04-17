export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export async function getCurrentUser(): Promise<AuthUser | null> {
  return {
    id: "demo-user",
    name: "Ravi",
    email: "ravi@example.com"
  };
}

export async function requireUser() {
  const user = await getCurrentUser();

  if (!user) {
    throw new Error("User is not authenticated.");
  }

  return user;
}
