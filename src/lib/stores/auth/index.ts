// Define the response interface
export interface SessionTokenResponse {
  Username: string;
  Status: string;
  token: string;
  expiresIn: number;
}

// Define the request interface
export interface SessionTokenRequest {
  sessionId: string;
  app: string;
}

