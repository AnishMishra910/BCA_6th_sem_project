import {Role} from "@prisma/client"
export interface JwtPayload {
  sub: number;
  email: string;
  role: Role; // Using a union type for better safety
  iat?: number;
  exp?: number;
}