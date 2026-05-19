import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        try {
          const res = await fetch(
            `${process.env.NEXT_PUBLIC_BASE_URL}/auth/login`,
            {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                email: credentials.email,
                password: credentials.password,
              }),
            }
          );

          const data = await res.json();

          if (!res.ok || !data.success) return null;

          const { user, accessToken, refreshToken } = data.data;
          const profileImage = {
            public_id: user.profileImage?.public_id || "",
            url: user.profileImage?.url || "",
          };

          return {
            id: user._id,
            _id: user._id,
            email: user.email,
            role: user.role,
            name: user.name || user.email,
            image: profileImage.url || null,
            phoneNumber: user.phoneNumber || "",
            isActive: Boolean(user.isActive),
            isEmailVerified: Boolean(user.isEmailVerified),
            profileImage,
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
            accessToken,
            refreshToken,
          };
        } catch {
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        const authUser = user as Record<string, unknown>;

        token._id = authUser._id as string;
        token.role = authUser.role as string;
        token.name = authUser.name as string;
        token.email = authUser.email as string;
        token.image = authUser.image as string | null;
        token.phoneNumber = authUser.phoneNumber as string;
        token.isActive = authUser.isActive as boolean;
        token.isEmailVerified = authUser.isEmailVerified as boolean;
        token.profileImage = authUser.profileImage as {
          public_id?: string;
          url?: string;
        };
        token.createdAt = authUser.createdAt as string;
        token.updatedAt = authUser.updatedAt as string;
        token.accessToken = authUser.accessToken as string;
        token.refreshToken = authUser.refreshToken as string;
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken as string;
      session.refreshToken = token.refreshToken as string;
      session.user._id = token._id as string;
      session.user.role = token.role as string;
      session.user.name = (token.name as string | undefined) ?? session.user.name;
      session.user.email = (token.email as string) ?? session.user.email;
      session.user.image = (token.image as string | null | undefined) ?? null;
      session.user.phoneNumber = token.phoneNumber as string | undefined;
      session.user.isActive = token.isActive as boolean | undefined;
      session.user.isEmailVerified = token.isEmailVerified as boolean | undefined;
      session.user.profileImage = token.profileImage as
        | { public_id?: string; url?: string }
        | undefined;
      session.user.createdAt = token.createdAt as string | undefined;
      session.user.updatedAt = token.updatedAt as string | undefined;
      return session;
    },
  },
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: 7 * 24 * 60 * 60,
  },
  secret: process.env.NEXTAUTH_SECRET,
});
