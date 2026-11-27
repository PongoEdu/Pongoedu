import { apiRequest } from "./http";
import type {
  AtivarContaRequest,
  LoginRequest,
  LoginResponse,
  RedefinirSenhaRequest,
  TokenInfoResponse,
} from "./types";

export const authApi = {
  login(payload: LoginRequest): Promise<LoginResponse> {
    return apiRequest<LoginResponse>("/auth/login", {
      method: "POST",
      body: payload,
      auth: false,
    });
  },
  /** Responde igual exista ou não o e-mail (a API não revela contas). */
  esqueciSenha(email: string): Promise<void> {
    return apiRequest<void>("/auth/esqueci-senha", { method: "POST", body: { email }, auth: false });
  },
  validarToken(token: string): Promise<TokenInfoResponse> {
    return apiRequest<TokenInfoResponse>("/auth/token/validar", { method: "POST", body: { token }, auth: false });
  },
  ativarConta(payload: AtivarContaRequest): Promise<void> {
    return apiRequest<void>("/auth/ativar-conta", { method: "POST", body: payload, auth: false });
  },
  redefinirSenha(payload: RedefinirSenhaRequest): Promise<void> {
    return apiRequest<void>("/auth/redefinir-senha", { method: "POST", body: payload, auth: false });
  },
};
