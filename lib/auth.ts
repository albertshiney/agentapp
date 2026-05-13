import NextAuth from "next-auth";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import Google from "next-auth/providers/google";
import Resend from "next-auth/providers/resend";
import { clientPromise } from "./mongo";
import { resend, RESEND_FROM, magicLinkEmail } from "./resend";

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: MongoDBAdapter(clientPromise),
  session: { strategy: "database" },
  pages: { signIn: "/signin", verifyRequest: "/verify-request", newUser: "/onboarding" },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Resend({
      apiKey: process.env.RESEND_API_KEY,
      from: RESEND_FROM,
      async sendVerificationRequest({ identifier, url }) {
        const { host } = new URL(url);
        const { subject, html, text } = magicLinkEmail(url, host);
        await resend.emails.send({ from: RESEND_FROM, to: identifier, subject, html, text });
      },
    }),
  ],
  callbacks: {
    async session({ session, user }) {
      if (session.user) session.user.id = user.id;
      return session;
    },
  },
});
