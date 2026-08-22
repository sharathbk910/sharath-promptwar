import { withAuth } from "next-auth/middleware";

export default withAuth({
  pages: {
    signIn: "/login",
  },
});

export const config = {
  // Protect all routes except: login page, NextAuth internals, static assets, and Next.js internals
  matcher: [
    "/((?!login|api/auth|_next/static|_next/image|favicon.ico|icon.svg|public).*)",
  ],
};
