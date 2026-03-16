export interface User {
  email: string;
  full_name: string;
  role: string;
  created_at: string;
}

export interface VPNRequest {
  id: string;
  email: string;
  reason: string;
  user_notes: string;
  status: string;
  created_at: string;
  updated_at?: string;
  reviewed_by?: string;
  admin_comment?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  role: string;
  email: string;
  full_name: string;
}