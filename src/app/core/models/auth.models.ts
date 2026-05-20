export interface User {
  id: string;
  username: string;
  displayName: string;
  password?: string;
}

export interface AuthSession {
  token: string;
  user: User;
}

export interface LoginCredentials {
  username: string;
  password: string;
}
