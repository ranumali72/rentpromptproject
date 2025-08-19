import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import axios from 'axios';

// Authentication options
const authOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID,
      clientSecret: process.env.GITHUB_CLIENT_SECRET,
    }),
  ],
  secret: process.env.NEXTAUTH_SECRET,
  callbacks: {
    async signIn({ user, account }: any) {
      const payloadApiUrl = process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL;

      if (!payloadApiUrl) {
        console.error('NEXT_PUBLIC_PAYLOAD_SERVER_URL is not defined');
        return false;
      }

      try {
        // Check if user exists in Payload CMS
        const response = await axios.get(`${payloadApiUrl}/api/users`, {
          params: {
            where: { email: { equals: user.email } },
          },
          headers: { 'Content-Type': 'application/json' }, withCredentials: true,
        });

        const users = response.data.docs;

        if (users.length > 0) {
          const credentials = {
            email: user.email,
            InputCred: 'R8f$2nZx&9pQ@6jT!mD',
            authProvider: users[0].AuthProvider,
          };
          const encodedCredentials = encodeURIComponent(JSON.stringify(credentials));
          return `/sign-in?credentials=${encodedCredentials}`;
        } else {
          // Create new user in Payload CMS
          await axios.post(
            `${payloadApiUrl}/api/users`,
            {
              email: user.email,
              password: 'R8f$2nZx&9pQ@6jT!mD',
              role: 'user',
              followers: [],
              following: [],
              coinBalance: 25,
              _verified: true,
              _verificationToken: null,
              user_name: user.name,
              AuthProvider: account.provider,
              tokens: 0,
            },
            { headers: { 'Content-Type': 'application/json' } }
          );

          const credentials = {
            email: user.email,
            InputCred: 'R8f$2nZx&9pQ@6jT!mD',
            UserJourney: true,
            authprovider: account.provider,
          };
          const encodedCredentials = encodeURIComponent(JSON.stringify(credentials));
          return `/sign-in?credentials=${encodedCredentials}`;
        }
      } catch (error) {
        console.error('Error communicating with Payload CMS:', error);
        return false;
      }
    },
    async session({ session, token }: any) {
      session.user.id = token.sub;
      return session;
    },
  },
};
export default NextAuth(authOptions);