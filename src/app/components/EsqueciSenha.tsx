import { useState } from "react";
import { Link } from "react-router";
import { ArrowLeft, MailCheck } from "lucide-react";
import { authApi } from "../../lib/api/auth";
import { mensagemDeErro } from "../auth/AuthContext";
import { AuthErro, AuthShell, authButtonClass, authButtonStyle, authInputClass } from "./shared/AuthShell";

export function EsqueciSenha() {
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro(null);
    setEnviando(true);
    try {
      await authApi.esqueciSenha(email.trim());
      setEnviado(true);
    } catch (err) {
      setErro(mensagemDeErro(err, "Não foi possível enviar o e-mail. Tente novamente."));
    } finally {
      setEnviando(false);
    }
  };

  if (enviado) {
    return (
      <AuthShell titulo="Verifique seu e-mail">
        <div className="mb-6 flex justify-center text-[#06b347]">
          <MailCheck size={56} />
        </div>
        <p className="mb-8 text-center text-[15px] text-[#4b5563]">
          Se <strong>{email.trim()}</strong> estiver cadastrado e ativo, enviamos um link para criar uma nova senha.
          O link vale por 1 hora.
        </p>
        <Link
          to="/login"
          className={`${authButtonClass} no-underline`}
          style={authButtonStyle}
        >
          Voltar ao login
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      titulo="Esqueceu a senha?"
      descricao="Informe o e-mail da sua conta. Enviaremos um link para você criar uma nova senha."
    >
      <form onSubmit={handleSubmit}>
        {erro && <AuthErro mensagem={erro} />}

        <div className="mb-7">
          <label htmlFor="email" className="mb-2.5 block text-sm font-bold text-[#344054]">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setErro(null);
            }}
            required
            autoFocus
            maxLength={150}
            className={authInputClass}
            placeholder="seu@email.com"
          />
        </div>

        <button type="submit" disabled={enviando} className={authButtonClass} style={authButtonStyle}>
          {enviando ? "Enviando..." : "Enviar link"}
        </button>

        <Link
          to="/login"
          className="mt-6 flex items-center justify-center gap-2 text-sm font-bold no-underline hover:underline"
          style={{ color: "var(--green)" }}
        >
          <ArrowLeft size={16} />
          Voltar ao login
        </Link>
      </form>
    </AuthShell>
  );
}
