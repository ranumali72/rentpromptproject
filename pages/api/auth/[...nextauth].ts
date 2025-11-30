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
        const oauthPassword = account?.providerAccountId || 'R8f$2nZx&9pQ@6jT!mD';
        
        // Check if user exists in Payload CMS
        const response = await fetch(`${payloadApiUrl}/api/users/getUserByEmail/${user.email}`,{ 
          headers: { 'Content-Type': 'application/json' }, credentials: 'include',
        });

        const data = await response.json();

        const users = data.formattedUser;
        let isNewUser = false;

        if (data.success===true) {
          const credentials = {
            email: user.email,
            authProvider: user.authprovider,
          };
          const encodedCredentials = encodeURIComponent(JSON.stringify(credentials));
          return `/sign-in?credentials=${encodedCredentials}`;
        } else {
          // Create new user in Payload CMS
          await axios.post(
            `${payloadApiUrl}/api/users?depth=0`,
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

          isNewUser = true;
          try {
            const nameFromEmail = user.email.split('@')[0];
            
            const difySetupReq = await fetch(
              `${process.env.NEXT_PUBLIC_API_PREFIX}/setup`,
              {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  name: nameFromEmail,
                  email: user.email,
                  password: 'R8f$2nZx&9pQ@6jT!mD',
                }),
              }
            );

            if (!difySetupReq.ok) {
              const difyData = await difySetupReq.json();
              console.error('Dify setup failed for OAuth user:', difyData);
              // Continue with normal flow even if Dify setup fails
            }
          } catch (difyErr) {
            console.error('Error setting up Dify for OAuth user:', difyErr);
            // Continue with normal flow even if Dify setup fails
          }

          const credentials = {
            email: user.email,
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