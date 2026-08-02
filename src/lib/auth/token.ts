import { jwtDecode } from "jwt-decode";

interface TokenClaims {
  sub: string;
  roles: string;
  iat: number;
  exp: number;
}

export function isTokenExpired(token: string): boolean {
  try {
    const { exp } = jwtDecode<TokenClaims>(token);
    return Date.now() >= exp * 1000;
  } catch {
    return true;
  }
}
