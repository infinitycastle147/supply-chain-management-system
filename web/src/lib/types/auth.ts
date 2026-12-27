export type Role = "admin" | "wmanager" | "supplier" | "deliveryman" | "customer";

export interface Session {
  token: string;
  role: Role;
  userId: string;
  email: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  username: string;
  id: string;
  role: Role;
  success: boolean;
}

export type SelfRegisterRole = "customer" | "supplier";

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone: string;
  role: SelfRegisterRole;
  address: string;
  pincode: string;
}
