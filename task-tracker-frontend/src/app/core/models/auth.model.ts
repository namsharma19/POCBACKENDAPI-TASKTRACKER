// ─── Auth Models ──────────────────────────────────────────────────────────────

export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
    role?: string;
}

export interface UserDto {
    id: number;
    username: string;
    email: string;
    role: string;
}

export interface AuthResponse {
    success: boolean;
    message: string;
    token?: string;
    user?: UserDto;
}
