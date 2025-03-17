import { jwtDecode } from "jwt-decode";

export const isTokenExpired = (token: string): boolean => {
  try {
    const decodedToken = jwtDecode<{ exp: number }>(token);
    console.log("decodedToken", decodedToken);
    const currentTime = Date.now() / 1000; 

    console.log("currentTime", currentTime);
    console.log("decodedToken.exp", decodedToken.exp < currentTime);
    return !(decodedToken.exp < currentTime); 
  } catch (error) {
    return true; 
  }
};