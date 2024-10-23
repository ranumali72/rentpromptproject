
import NextAuth from 'next-auth';
import GoogleProvider from 'next-auth/providers/google';
import GitHubProvider from 'next-auth/providers/github';
import { redirect, useRouter } from 'next/navigation';
import payload from "payload";
import crypto from 'crypto';
import { getPayloadClient } from "../../../server/get-payload";
import express, { Request, Response } from "express";
import { serialize } from 'cookie';


export default NextAuth({ 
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
    async signIn({ user, session, token}:any) {
      const payload = await getPayloadClient();
      
      
      const {docs: users} = await payload.find({
        collection: "users",
        where: {
          email: {
            equals: user.email,
          },
        },
      });

      if (users.length > 0) {
        // console.log("email:", user.email)
        // console.log("password:", user.id)
        return `/sign-in?email=${user.email}&password=mypass123`;
        
        // const authData = {
        //   email: user.email,
        //   password: "mypass123", // Google's unique ID for the user
        // };

        // try {
        //   const response = await fetch(
        //     `${process.env.PAYLOAD_PUBLIC_SERVER_URL}/api2/user/signin`,
        //     {
        //       method: "POST",
        //       headers: {
        //         "Content-Type": "application/json",
        //       },
        //       body: JSON.stringify(authData),
        //     }
        //   );
          
        //   if (response.ok) {
        //     const data = await response.json();
        //     console.log("User signed in successfully:", data);
        //     return true;
        //   } else {
        //     console.error("Failed to sign in user:", response.statusText);
        //     return false;
        //   }
        // } catch (error) {
        //   console.error("Error during sign-in:", error);
        //   return false}
      }
      else{
        console.log("Creating new user")
        console.log('email:', user.email)

        await payload.create({
          collection: "users",
          data: {
            email:user.email,
            password: 'mypass123',
            role: "user",
            followers: [],
            following: [],
            coinBalance: 25,
            _verified: true,
            user_name: user.name,
            _verificationToken: null
          },
        });

        // const authData = {
        //   email: user.email,
        //   password: "mypass123", // Google's unique ID for the user
        // };

        // const response = await fetch(
        //   `${process.env.PAYLOAD_PUBLIC_SERVER_URL}/api2/user/create`,
        //     {
        //       method: "POST",
        //       headers: {
        //         "Content-Type": "application/json",
        //       },
        //       body: JSON.stringify(authData),
        //     }
        //   );

        // if (!response.ok) {
        //   // toast.error(data.message);
        //   return;
        // }
        console.log("user created successfully")
        return '/sign-in'
      }
      
    },
    async session({ session, token, user }) {
    user.id = token.sub;
      return session;
    },
    },
  },
);