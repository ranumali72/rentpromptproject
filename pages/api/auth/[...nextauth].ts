import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import axios from 'axios';

// Authentication options
// Wrapper to access request cookies
export default async function auth(req: any, res: any) {
  const referralCode = req.cookies.referralCode || req.cookies?.get?.('referralCode') || '';

  return await NextAuth(req, res, {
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
          const oauthPassword = account?.providerAccountId || process.env.LEGACY_MIGRATION_PASSWORD || '';
          
          const response = await fetch(`${payloadApiUrl}/api/users/get-by-email?email=${encodeURIComponent(user.email)}`,{
            headers: {
              'Content-Type': 'application/json',
              // Trusted server-to-server call — bypasses the backend's per-IP
              // lookup limit so OAuth logins aren't 429'd into duplicate accounts.
              'x-internal-secret': process.env.INTERNAL_API_SECRET || '',
            },
            credentials: 'include',
          });
  
          const data = await response.json();
  
          const users = data.formattedUser;
          let isNewUser = false;
  
          if (data.success===true) {
            const existingAuthProvider = users.authprovider || 'email';
            
            // Case 1: User signed up with email/password
            if (existingAuthProvider === 'email' || existingAuthProvider === '') {
              return `/sign-in?error=email_account&email=${encodeURIComponent(user.email)}`;
            }
  
            // Case 2: User signed up with different OAuth provider
            if (existingAuthProvider !== account.provider) {
               return `/sign-in?error=use_${existingAuthProvider}&email=${encodeURIComponent(user.email)}`;
            }
  
            // Case 3: Same OAuth provider - DIRECT SIGN-IN
            // Do NOT update externalProfileImage on every sign-in — the user may have
            // set a custom profile image in the app that should take precedence.
            const loginData = {
              email: user.email,
              password: oauthPassword,
              userId: users.id,
              isNewUser: false,
              onboardingCompleted: users.onboardingCompleted || false,
            };
            const encodedData = encodeURIComponent(JSON.stringify(loginData));
            return `/api/auth/oauth-complete?data=${encodedData}`;
  
          } else {
            // Create new user in Payload CMS with providerId as password
            // Pass referralCode from cookie in the body
            const newUserResponse = await axios.post(
              `${payloadApiUrl}/api/users?depth=0`,
              {
                email: user.email,
                password: oauthPassword,
                role: 'user',
                followers: [],
                following: [],
                coinBalance: 10,
                _verified: true,
                _verificationToken: null,
                user_name: user.name,
                AuthProvider: account.provider,
                tokens: 0,
                onboardingCompleted: false,
                externalProfileImage: user.image,
                // Pass the referral code we captured from cookies
                referralCookieValue: referralCode,
              },
              {
                headers: {
                  'Content-Type': 'application/json',

                  'x-internal-secret': process.env.INTERNAL_API_SECRET || '',
                },
              }
            );
  
            const newUser = newUserResponse.data;
  
            isNewUser = true;
            /* 
            try {
              const nameFromEmail = user.email.split('@')[0];
              
              fetch(
                `${process.env.NEXT_PUBLIC_API_PREFIX}/setup`,
                {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    name: nameFromEmail,
                    email: user.email,
                    password: oauthPassword,
                  }),
                }
              ).catch(err => console.error('Error setting up Dify async:', err));
            } catch (difyErr) {
              console.error('Error setting up Dify for OAuth user:', difyErr);
              // Continue with normal flow even if Dify setup fails
            }
            */
  
            // New user - DIRECT SIGN-IN
            const loginData = {
              email: user.email,
              password: oauthPassword,
              userId: newUser?.doc?.id,
              isNewUser: true,
              image: user.image,
              onboardingCompleted: false,
            };
            const encodedData = encodeURIComponent(JSON.stringify(loginData));
            return `/api/auth/oauth-complete?data=${encodedData}`;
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
  });
}
