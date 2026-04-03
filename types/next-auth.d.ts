import NextAuth from "next-auth";

declare module "next-auth" {
  interface User {
    id: string;
    username: string;
    role: string;
    fullName: string;
  }

  interface Session {
    user: User & {
      id: string;
      username: string;
      role: string;
      fullName: string;
    };
  }
}
