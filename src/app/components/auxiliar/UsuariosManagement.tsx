import { useEffect, useState } from "react";
import { Users, Plus, Search, Mail, Trash2, X, Lock, LockOpen, Send } from "lucide-react";
import { toast } from "sonner";
import { usuariosApi } from "../../../lib/api/usuarios";
import { mensagemDeErro } from "../../auth/AuthContext";
import type { Perfil, UsuarioResponse } from "../../../lib/api/types";
import { Paginacao, usePaginacao } from "../shared/Paginacao";

interface ConviteForm {
  email: string;
  emailConfirmacao: string;
  perfil: Perfil;
}

const emptyForm: ConviteForm = {
  email: "",
  emailConfirmacao: "",
  perfil: "PROFESSOR",
};

const inputClass =
  "w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:outline-none focus:border-primary transition-colors disabled:opacity-60";

export function UsuariosManagement() {
  const [usuarios, setUsuarios] = useState<UsuarioResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  /** Usuário cujo e-mail está sendo trocado; nulo = convidar um novo usuário. */
  const [editando, setEditando] = useState<UsuarioResponse | null>(null);
  const [form, setForm] = useState<ConviteForm>(emptyForm);
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    fetchUsuarios();
  }, []);

  const fetchUsuarios = async () => {
    setLoading(true);
    try {
      const data = await usuariosApi.listar();
      setUsuarios(data);
    } catch (err) {
      toast.error(mensagemDeErro(err, "Erro ao buscar usuários."));
    } finally {
      setLoading(false);
    }
  };

  const abrirNovo = () => {
    setEditando(null);
    setForm(emptyForm);
    setModalAberto(true);
  };

  const abrirTrocaEmail = (usuario: UsuarioResponse) => {
    setEditando(usuario);
    setForm({ email: "", emailConfirmacao: "", perfil: usuario.perfil });
    setModalAberto(true);
  };

  const handleSubmit = async () => {
    const email = form.email.trim();
    const confirmacao = form.emailConfirmacao.trim();
    if (!email || !confirmacao) {
      toast.error("Informe o e-mail nos dois campos.");
      return;
    }
    if (email.toLowerCase() !== confirmacao.toLowerCase()) {
      toast.error("Os e-mails não conferem. Digite o mesmo e-mail nos dois campos.");
      return;
    }
    setSalvando(true);
    try {
      if (editando) {
        await usuariosApi.alterarEmail(editando.id, { email, emailConfirmacao: confirmacao });
        toast.success(`E-mail alterado. Um link de cadastro foi enviado para ${email}.`);
      } else {
        await usuariosApi.convidar({ email, emailConfirmacao: confirmacao, perfil: form.perfil });
        toast.success(`Convite enviado para ${email}. A conta será ativada quando a pessoa criar a senha.`);
      }
      setModalAberto(false);
      fetchUsuarios();
    } catch (err) {
      toast.error(mensagemDeErro(err, "Erro ao salvar usuário."));
    } finally {
      setSalvando(false);
    }
  };

  const handleReenviar = async (usuario: UsuarioResponse) => {
    try {
      await usuariosApi.reenviarConvite(usuario.id);
      toast.success(`Novo link enviado para ${usuario.email}.`);
    } catch (err) {
      toast.error(mensagemDeErro(err, "Erro ao reenviar o convite."));
    }
  };

  const handleDesbloquear = async (usuario: UsuarioResponse) => {
    try {
      await usuariosApi.desbloquear(usuario.id);
      toast.success(`Conta de "${usuario.nome}" desbloqueada.`);
      fetchUsuarios();
    } catch (err) {
      toast.error(mensagemDeErro(err, "Erro ao desbloquear usuário."));
    }
  };

  const handleRemover = async (usuario: UsuarioResponse) => {
    if (!confirm(`Remover o usuário "${usuario.nome}"?`)) return;
    try {
      await usuariosApi.remover(usuario.id);
      toast.success("Usuário removido (ou inativado, se houver histórico vinculado).");
      fetchUsuarios();
    } catch (err) {
      toast.error(mensagemDeErro(err, "Erro ao remover usuário."));
    }
  };

  const filtrados = usuarios.filter(
    (u) =>
      u.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const { pagina, setPagina, totalPaginas, itensPagina, total, tamanho } = usePaginacao(filtrados, 10, searchTerm);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl">Usuários</h1>
          </div>
          <p className="text-muted-foreground">
            Cadastre o e-mail de professores e auxiliares: cada pessoa cria a própria senha pelo link recebido
          </p>
        </div>
        <button
          onClick={abrirNovo}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:scale-105 transition-transform shadow-lg flex items-center gap-2"
        >
          <Plus size={20} />
          <span>Novo Usuário</span>
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Buscar por nome ou e-mail..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl border-2 border-border bg-background focus:outline-none focus:border-primary transition-colors"
        />
      </div>

      <div className="bg-card border-2 border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-accent border-b-2 border-border">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-medium">Nome</th>
                <th className="px-6 py-4 text-left text-sm font-medium">E-mail</th>
                <th className="px-6 py-4 text-left text-sm font-medium">Perfil</th>
                <th className="px-6 py-4 text-left text-sm font-medium">Status</th>
                <th className="px-6 py-4 text-left text-sm font-medium">Ações</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    Carregando...
                  </td>
                </tr>
              ) : filtrados.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted-foreground">
                    Nenhum usuário encontrado
                  </td>
                </tr>
              ) : (
                itensPagina.map((usuario) => (
                  <tr key={usuario.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                    <td className="px-6 py-4">
                      {usuario.pendente ? (
                        <span className="text-muted-foreground italic">Aguardando cadastro</span>
                      ) : (
                        usuario.nome
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">{usuario.email}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 rounded-full text-xs border bg-accent">
                        {usuario.perfil === "PROFESSOR" ? "Professor" : "Auxiliar de Laboratório"}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      {usuario.pendente ? (
                        <span className="px-3 py-1 rounded-full text-xs border bg-amber-100 text-amber-700 border-amber-200">
                          Pendente
                        </span>
                      ) : (
                        <span
                          className={`px-3 py-1 rounded-full text-xs border ${
                            usuario.ativo
                              ? "bg-green-100 text-green-700 border-green-200"
                              : "bg-gray-100 text-gray-600 border-gray-200"
                          }`}
                        >
                          {usuario.ativo ? "Ativo" : "Inativo"}
                        </span>
                      )}
                      {usuario.bloqueado && (
                        <span className="ml-2 inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs border bg-red-100 text-red-700 border-red-200">
                          <Lock size={12} /> Bloqueado
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {usuario.pendente && (
                          <button
                            onClick={() => handleReenviar(usuario)}
                            className="p-2 hover:bg-accent rounded-lg transition-colors text-primary"
                            title="Reenviar link de cadastro"
                          >
                            <Send size={16} />
                          </button>
                        )}
                        {usuario.bloqueado && (
                          <button
                            onClick={() => handleDesbloquear(usuario)}
                            className="p-2 hover:bg-accent rounded-lg transition-colors text-green-700"
                            title="Desbloquear conta"
                          >
                            <LockOpen size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => abrirTrocaEmail(usuario)}
                          className="p-2 hover:bg-accent rounded-lg transition-colors text-primary"
                          title="Alterar e-mail"
                        >
                          <Mail size={16} />
                        </button>
                        <button
                          onClick={() => handleRemover(usuario)}
                          className="p-2 hover:bg-accent rounded-lg transition-colors text-red-600"
                          title="Excluir"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Paginacao pagina={pagina} totalPaginas={totalPaginas} total={total} tamanho={tamanho} onChange={setPagina} />

      {modalAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalAberto(false)} />
          <div className="relative bg-card border-2 border-border rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b-2 border-border">
              <h2 className="text-xl font-semibold">{editando ? "Alterar e-mail" : "Novo Usuário"}</h2>
              <button onClick={() => setModalAberto(false)} className="p-2 hover:bg-accent rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {editando ? (
                <div className="rounded-xl border-2 border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  Ao trocar o e-mail de <strong>{editando.email}</strong>, a conta fica pendente: a senha atual deixa de
                  valer e um novo link será enviado para o novo e-mail, onde a pessoa cria uma nova senha. O histórico é
                  mantido.
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Informe apenas o e-mail. Enviaremos um link para a pessoa informar o nome e criar a senha — a conta só é
                  ativada depois disso.
                </p>
              )}

              <div>
                <label className="block text-sm font-medium mb-1.5">
                  {editando ? "Novo e-mail" : "E-mail"} <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className={inputClass}
                  autoFocus
                  maxLength={150}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">
                  Confirme o e-mail <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  value={form.emailConfirmacao}
                  onChange={(e) => setForm((p) => ({ ...p, emailConfirmacao: e.target.value }))}
                  onPaste={(e) => e.preventDefault()}
                  placeholder="Digite o e-mail novamente"
                  className={inputClass}
                  maxLength={150}
                />
                {form.emailConfirmacao && form.email.trim().toLowerCase() !== form.emailConfirmacao.trim().toLowerCase() && (
                  <p className="mt-1.5 text-sm text-red-600">Os e-mails não conferem.</p>
                )}
              </div>

              {!editando && (
                <div>
                  <label className="block text-sm font-medium mb-1.5">Perfil</label>
                  <select
                    value={form.perfil}
                    onChange={(e) => setForm((p) => ({ ...p, perfil: e.target.value as Perfil }))}
                    className={`${inputClass} appearance-none cursor-pointer`}
                  >
                    <option value="PROFESSOR">Professor</option>
                    <option value="AUXILIAR_LABORATORIO">Auxiliar de Laboratório</option>
                  </select>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 p-6 border-t-2 border-border">
              <button
                onClick={() => setModalAberto(false)}
                className="px-6 py-3 rounded-xl border-2 border-border hover:bg-accent transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSubmit}
                disabled={salvando}
                className="px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:scale-105 transition-transform shadow-lg disabled:opacity-60"
              >
                {salvando ? "Enviando..." : editando ? "Alterar e enviar link" : "Enviar convite"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
