import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import { getMongoClientPromise } from "@/lib/mongodb";

export const { handlers, auth, signIn, signOut } = NextAuth({
  // El adapter recibe la promesa de conexión ya cacheada (no un cliente
  // sin conectar ni una referencia a función), tal como espera
  // @auth/mongodb-adapter.
  adapter: MongoDBAdapter(getMongoClientPromise()),
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET ?? process.env.AUTH_SECRET,
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  callbacks: {
    session({ session, user }) {
      session.user.id = user.id;
      return session;
    },
  },
});
