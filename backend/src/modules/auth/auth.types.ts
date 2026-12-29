import { Role, UserStatus } from '@prisma/client';

export interface JwtAccessPayload {
  userId: string;
  email: string;
  role: Role;
  status: UserStatus;
}

export interface SanitizedUser {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  profileImage: string | null;
  role: Role;
  status: UserStatus;
  emailVerified: Boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface AuthResponse {
  user: SanitizedUser;
  tokens: AuthTokens;
}

