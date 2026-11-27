import { apiRequest } from "./http";
import type { AlterarEmailUsuarioRequest, ConvidarUsuarioRequest, Perfil, UsuarioResponse } from "./types";

export const usuariosApi = {
  /** Cadastra só o e-mail: a conta fica pendente até a pessoa criar a senha pelo link recebido. */
  convidar(payload: ConvidarUsuarioRequest): Promise<UsuarioResponse> {
    return apiRequest<UsuarioResponse>("/usuarios", { method: "POST", body: payload });
  },
  reenviarConvite(id: number): Promise<UsuarioResponse> {
    return apiRequest<UsuarioResponse>(`/usuarios/${id}/reenviar-convite`, { method: "POST" });
  },
  listar(perfil?: Perfil): Promise<UsuarioResponse[]> {
    return apiRequest<UsuarioResponse[]>("/usuarios", { query: { perfil } });
  },
  buscar(id: number): Promise<UsuarioResponse> {
    return apiRequest<UsuarioResponse>(`/usuarios/${id}`);
  },
  /** Única alteração cadastral do auxiliar; a conta volta a pendente e recebe novo convite. */
  alterarEmail(id: number, payload: AlterarEmailUsuarioRequest): Promise<UsuarioResponse> {
    return apiRequest<UsuarioResponse>(`/usuarios/${id}/email`, { method: "PUT", body: payload });
  },
  desbloquear(id: number): Promise<UsuarioResponse> {
    return apiRequest<UsuarioResponse>(`/usuarios/${id}/desbloquear`, { method: "PUT" });
  },
  remover(id: number): Promise<UsuarioResponse> {
    return apiRequest<UsuarioResponse>(`/usuarios/${id}`, { method: "DELETE" });
  },
};
