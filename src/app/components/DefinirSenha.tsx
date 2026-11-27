import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { toast } from "sonner";
import { Eye, EyeOff } from "lucide-react";
import { authApi } from "../../lib/api/auth";
import type { TokenInfoResponse } from "../../lib/api/types";
import { mensagemDeErro } from "../auth/AuthContext";
import { AuthErro, AuthShell, authButtonClass, authButtonStyle, authInputClass } from "./shared/AuthShell";

const SENHA_MIN = 6;

/**
 * Destino dos links enviados por e-mail (?token=...):
 *  - CONVITE: a pessoa informa nome e senha (duas vezes) e a conta passa a valer;
 *  - REDEFINICAO_SENHA: a pessoa informa a nova senha (duas vezes).
 */
export function DefinirSenha() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const navigate = useNavigate();

  const [info, setInfo] = useState<TokenInfoResponse | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erroLink, setErroLink] = useState<string | null>(null);

  const [nome, setNome] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setErroLink("Link inválido. Use o link enviado ao seu e-mail.");
      setCarregando(false);
      return;
    }
    authApi
      .validarToken(token)
      .then((r) => {
        setInfo(r);
        setNome(r.nomeSugerido);
      })
      .catch((err) => setErroLink(mensagemDeErro(err, "Link inválido ou expirado.")))
      .finally(() => setCarregando(false));
  }, [token]);

  if (carregando) {
    return (
      <AuthShell titulo="Validando link...">
        <p className="text-center text-[#74829c]">Aguarde um instante.</p>
      </AuthShell>
    );
  }

  if (erroLink || !info) {
    return (
      <AuthShell titulo="Link indisponível">
        <AuthErro mensagem={erroLink ?? "Link inválido ou expirado."} />
        <p className="mb-8 text-center text-[15px] text-[#74829c]">
          Se você está criando seu cadastro, peça um novo link ao auxiliar de laboratório. Se esqueceu a senha, peça
          um novo link na tela de login.
        </p>
        <Link to="/esqueci-senha" className={`${authButtonClass} no-underline`} style={authButtonStyle}>
          Esqueci minha senha
        </Link>
      </AuthShell>
    );
  }

  const convite = info.tipo === "CONVITE";

  const validar = (): string | null => {
    if (convite && !nome.trim()) return "Informe seu nome.";
    if (senha.length < SENHA_MIN) return `A senha deve ter ao menos ${SENHA_MIN} caracteres.`;
    if (senha !== confirmacao) return "As senhas não conferem. Digite a mesma senha nos dois campos.";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problema = validar();
    if (problema) {
      setErro(problema);
      return;
    }
    setErro(null);
    setEnviando(true);
    try {
      if (convite) {
        await authApi.ativarConta({ token, nome: nome.trim(), senha, confirmacaoSenha: confirmacao });
        toast.success("Cadastro concluído! Entre com seu e-mail e a senha criada.");
      } else {
        await authApi.redefinirSenha({ token, senha, confirmacaoSenha: confirmacao });
        toast.success("Senha alterada! Entre com a nova senha.");
      }
      navigate("/login", { replace: true });
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível salvar a senha. Tente novamente."));
    } finally {
      setEnviando(false);
    }
  };

  const limpar = () => setErro(null);
  const tipoCampo = mostrar ? "text" : "password";

  return (
    <AuthShell
      titulo={convite ? "Conclua seu cadastro" : "Crie uma nova senha"}
      descricao={convite ? "Informe seu nome e crie uma senha para ativar sua conta." : "Digite a nova senha duas vezes."}
    >
      <form onSubmit={handleSubmit}>
        {erro && <AuthErro mensagem={erro} />}

        <div className="mb-5">
          <label htmlFor="email" className="mb-2 block text-sm font-bold text-[#344054]">
            E-mail
          </label>
          <input id="email" type="email" value={info.email} disabled className={authInputClass} />
        </div>

        {convite && (
          <div className="mb-5">
            <label htmlFor="nome" className="mb-2 block text-sm font-bold text-[#344054]">
              Nome completo
            </label>
            <input
              id="nome"
              type="text"
              value={nome}
              onChange={(e) => {
                setNome(e.target.value);
                limpar();
              }}
              required
              maxLength={150}
              autoFocus
              className={authInputClass}
            />
          </div>
        )}

        <div className="mb-5">
          <label htmlFor="senha" className="mb-2 block text-sm font-bold text-[#344054]">
            {convite ? "Senha" : "Nova senha"}
          </label>
          <div className="relative">
            <input
              id="senha"
              type={tipoCampo}
              value={senha}
              onChange={(e) => {
                setSenha(e.target.value);
                limpar();
              }}
              required
              minLength={SENHA_MIN}
              maxLength={100}
              autoFocus={!convite}
              autoComplete="new-password"
              placeholder={`Mínimo ${SENHA_MIN} caracteres`}
              className={`${authInputClass} pr-12`}
            />
            <button
              type="button"
              onClick={() => setMostrar((v) => !v)}
              aria-label={mostrar ? "Ocultar senhas" : "Mostrar senhas"}
              className="absolute right-[16px] top-1/2 -translate-y-1/2 border-0 bg-transparent text-[#8fa0ba]"
            >
              {mostrar ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
        </div>

        <div className="mb-7">
          <label htmlFor="confirmacao" className="mb-2 block text-sm font-bold text-[#344054]">
            Confirme a senha
          </label>
          <input
            id="confirmacao"
            type={tipoCampo}
            value={confirmacao}
            onChange={(e) => {
              setConfirmacao(e.target.value);
              limpar();
            }}
            required
            maxLength={100}
            autoComplete="new-password"
            placeholder="Digite a senha novamente"
            className={authInputClass}
          />
          {confirmacao && senha !== confirmacao && (
            <p className="mt-2 text-sm" style={{ color: "#b91c1c" }}>
              As senhas não conferem.
            </p>
          )}
        </div>

        <button type="submit" disabled={enviando} className={authButtonClass} style={authButtonStyle}>
          {enviando ? "Salvando..." : convite ? "Concluir cadastro" : "Salvar nova senha"}
        </button>
      </form>
    </AuthShell>
  );
}
