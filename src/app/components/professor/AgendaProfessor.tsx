import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { CalendarCheck, Plus, X, XCircle } from "lucide-react";
import { toast } from "sonner";
import { agendamentosApi } from "../../../lib/api/agendamentos";
import { useAtualizacaoAutomatica } from "../../../lib/useAtualizacaoAutomatica";
import { laboratoriosApi } from "../../../lib/api/laboratorios";
import { roteirosApi } from "../../../lib/api/roteiros";
import { mensagemDeErro } from "../../auth/AuthContext";
import { AlternadorVisao, CalendarioSemanal, ModalAgendamento } from "../agenda/CalendarioSemanal";
import { Paginacao, usePaginacao } from "../shared/Paginacao";
import type {
  AgendamentoResponse,
  DisponibilidadeResponse,
  LaboratorioResponse,
  RoteiroResponse,
  SituacaoAgendamento,
} from "../../../lib/api/types";
import { formatarData, formatarHora, formatarIntervaloHoras } from "../../../lib/formatacao";

const situacaoBadge: Record<SituacaoAgendamento, { label: string; color: string }> = {
  AGENDADO: { label: "Agendado", color: "bg-blue-100 text-blue-700 border-blue-200" },
  PREPARADO: { label: "Preparado", color: "bg-purple-100 text-purple-700 border-purple-200" },
  REALIZADO: { label: "Realizado", color: "bg-green-100 text-green-700 border-green-200" },
  CANCELADO: { label: "Cancelado", color: "bg-gray-100 text-gray-600 border-gray-200" },
};

/** Horário de fechamento do laboratório: nenhuma reserva pode terminar depois disso. */
const HORA_LIMITE = "17:00";

export function AgendaProfessor() {
  const [searchParams] = useSearchParams();
  const [agendamentos, setAgendamentos] = useState<AgendamentoResponse[]>([]);
  const [laboratorios, setLaboratorios] = useState<LaboratorioResponse[]>([]);
  const [roteiros, setRoteiros] = useState<RoteiroResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [visao, setVisao] = useState<"calendario" | "lista">("calendario");
  const [selecionado, setSelecionado] = useState<AgendamentoResponse | null>(null);
  const [modalAberto, setModalAberto] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [disponibilidade, setDisponibilidade] = useState<DisponibilidadeResponse | null>(null);

  const [form, setForm] = useState({
    laboratorioId: 0,
    roteiroId: Number(searchParams.get("roteiroId")) || 0,
    data: new Date().toISOString().slice(0, 10),
    horaInicio: "08:00",
    horaFim: "10:00",
    observacao: "",
  });

  useEffect(() => {
    fetchDados();
  }, []);

  useEffect(() => {
    if (Number(searchParams.get("roteiroId"))) {
      setForm((p) => ({ ...p, roteiroId: Number(searchParams.get("roteiroId")) }));
      setModalAberto(true);
    }
  }, [searchParams]);

  const fetchDados = async () => {
    setLoading(true);
    try {
      const [agendamentosData, laboratoriosData, roteirosData] = await Promise.all([
        agendamentosApi.listar(),
        laboratoriosApi.listar(),
        roteirosApi.listar(),
      ]);
      setAgendamentos(agendamentosData);
      setLaboratorios(laboratoriosData);
      setRoteiros(roteirosData);
    } catch (err) {
      toast.error(mensagemDeErro(err, "Erro ao buscar a agenda."));
    } finally {
      setLoading(false);
    }
  };

  const verificarDisponibilidade = async () => {
    if (!form.laboratorioId || !form.data) return;
    try {
      const resultado = await agendamentosApi.disponibilidade(form.laboratorioId, form.data);
      setDisponibilidade(resultado);
    } catch (err) {
      toast.error(mensagemDeErro(err, "Erro ao verificar disponibilidade."));
    }
  };

  useEffect(() => {
    if (modalAberto) verificarDisponibilidade();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.laboratorioId, form.data, modalAberto]);

  const abrirNovo = () => {
    setForm({
      laboratorioId: laboratorios[0]?.id ?? 0,
      roteiroId: Number(searchParams.get("roteiroId")) || 0,
      data: new Date().toISOString().slice(0, 10),
      horaInicio: "08:00",
      horaFim: "10:00",
      observacao: "",
    });
    setModalAberto(true);
  };

  const handleSubmit = async () => {
    if (!form.laboratorioId || !form.roteiroId) {
      toast.error("Selecione o laboratório e o roteiro.");
      return;
    }
    if (form.horaInicio >= form.horaFim) {
      toast.error("O horário de início deve ser anterior ao de fim.");
      return;
    }
    if (form.horaFim > HORA_LIMITE || form.horaInicio >= HORA_LIMITE) {
      toast.error("Não é possível agendar depois das 17h. O horário de fim deve ser até 17:00.");
      return;
    }
    setSalvando(true);
    try {
      await agendamentosApi.criar({
        laboratorioId: form.laboratorioId,
        roteiroId: form.roteiroId,
        data: form.data,
        horaInicio: `${form.horaInicio}:00`,
        horaFim: `${form.horaFim}:00`,
        observacao: form.observacao || null,
      });
      toast.success("Prática agendada com sucesso.");
      setModalAberto(false);
      fetchDados();
    } catch (err) {
      toast.error(mensagemDeErro(err, "Erro ao agendar prática. Verifique o horário escolhido."));
    } finally {
      setSalvando(false);
    }
  };

  // Atualiza a agenda sozinha (a situação muda quando o auxiliar conclui o preparo, por exemplo).
  const atualizarEmSegundoPlano = async () => {
    try {
      const dados = await agendamentosApi.listar();
      setAgendamentos(dados);
      setSelecionado((atual) => (atual ? dados.find((a) => a.id === atual.id) ?? atual : atual));
    } catch {
      // silencioso: a próxima tentativa roda sozinha
    }
  };
  useAtualizacaoAutomatica(atualizarEmSegundoPlano);

  const cancelar = async (id: number) => {
    if (!confirm("Cancelar este agendamento?")) return;
    try {
      await agendamentosApi.cancelar(id);
      toast.success("Agendamento cancelado.");
      fetchDados();
    } catch (err) {
      toast.error(mensagemDeErro(err, "Erro ao cancelar agendamento."));
    }
  };

  const roteiroEscolhido = roteiros.find((r) => r.id === form.roteiroId);

  const [filtroSituacao, setFiltroSituacao] = useState<"todas" | SituacaoAgendamento>("todas");
  const filtrados = agendamentos.filter((a) => filtroSituacao === "todas" || a.situacao === filtroSituacao);
  const { pagina, setPagina, totalPaginas, itensPagina, total, tamanho } = usePaginacao(filtrados, 10, filtroSituacao);

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl">Agendamento</h1>
          </div>
          <p className="text-muted-foreground">Acompanhe e organize seus agendamentos de práticas</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
        <AlternadorVisao valor={visao} onChange={setVisao} />
        <button
          onClick={abrirNovo}
          className="px-6 py-3 bg-primary text-primary-foreground rounded-xl hover:scale-105 transition-transform shadow-lg flex items-center gap-2"
        >
          <Plus size={20} />
          <span>Agendar Prática</span>
        </button>
        </div>
      </div>

      {visao === "calendario" ? (
        <CalendarioSemanal agendamentos={agendamentos} carregando={loading} onSelecionar={setSelecionado} />
      ) : (
        <>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground">
            Exibindo {filtrados.length} de {agendamentos.length} agendamentos
          </p>
          <label className="flex items-center gap-2 text-sm text-muted-foreground">
            Situação
            <select
              value={filtroSituacao}
              onChange={(e) => setFiltroSituacao(e.target.value as "todas" | SituacaoAgendamento)}
              className="min-w-[180px] cursor-pointer rounded-xl border-2 border-border bg-background px-4 py-2.5 text-foreground transition-colors focus:border-primary focus:outline-none"
            >
              <option value="todas">Todas as situações</option>
              {(Object.keys(situacaoBadge) as SituacaoAgendamento[]).map((k) => (
                <option key={k} value={k}>
                  {situacaoBadge[k].label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="bg-card border-2 border-border rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-accent border-b-2 border-border">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium">Data</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Horário</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Laboratório</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Roteiro</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Situação</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      Carregando...
                    </td>
                  </tr>
                ) : filtrados.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                      Nenhum agendamento encontrado
                    </td>
                  </tr>
                ) : (
                  itensPagina.map((a) => (
                    <tr key={a.id} className="border-b border-border hover:bg-accent/50 transition-colors">
                      <td className="px-6 py-4 text-sm">{formatarData(a.data)}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {formatarIntervaloHoras(a.horaInicio, a.horaFim)}
                      </td>
                      <td className="px-6 py-4 text-sm">{a.laboratorioNome}</td>
                      <td className="px-6 py-4 text-sm">{a.roteiroTitulo}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${situacaoBadge[a.situacao].color}`}>
                          {situacaoBadge[a.situacao].label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {a.situacao === "AGENDADO" && (
                          <button
                            onClick={() => cancelar(a.id)}
                            className="p-2 hover:bg-accent rounded-lg transition-colors text-red-600"
                            title="Cancelar"
                          >
                            <XCircle size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        <Paginacao pagina={pagina} totalPaginas={totalPaginas} total={total} tamanho={tamanho} onChange={setPagina} />
        </>
      )}

      {selecionado && (
        <ModalAgendamento
          agendamento={selecionado}
          onFechar={() => setSelecionado(null)}
          acoes={
            selecionado.situacao === "AGENDADO" && (
              <button
                onClick={async () => {
                  const id = selecionado.id;
                  setSelecionado(null);
                  await cancelar(id);
                }}
                className="inline-flex h-[42px] items-center gap-2 rounded-xl border border-brand-red px-5 text-[13px] text-brand-red hover:bg-[#fff0f0]"
                style={{ fontWeight: 600 }}
              >
                Cancelar agendamento
              </button>
            )
          }
        />
      )}

      {modalAberto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setModalAberto(false)} />
          <div className="relative bg-card border-2 border-border rounded-2xl shadow-2xl w-full max-w-lg mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b-2 border-border">
              <h2 className="text-xl font-semibold">Agendar Prática</h2>
              <button onClick={() => setModalAberto(false)} className="p-2 hover:bg-accent rounded-lg transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-medium mb-1.5">Laboratório</label>
                <select
                  value={form.laboratorioId}
                  onChange={(e) => setForm((p) => ({ ...p, laboratorioId: Number(e.target.value) }))}
                  className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
                >
                  <option value={0} disabled>
                    Selecione...
                  </option>
                  {laboratorios.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Roteiro</label>
                <select
                  value={form.roteiroId}
                  onChange={(e) => setForm((p) => ({ ...p, roteiroId: Number(e.target.value) }))}
                  className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:outline-none focus:border-primary transition-colors appearance-none cursor-pointer"
                >
                  <option value={0} disabled>
                    Selecione...
                  </option>
                  {roteiros.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.titulo}
                    </option>
                  ))}
                </select>
              </div>

              {roteiroEscolhido && (
                <div className="rounded-xl border-2 border-border bg-accent/40 p-4">
                  <p className="mb-3 text-sm font-medium">
                    Itens do roteiro ({roteiroEscolhido.materiais.length})
                  </p>
                  {roteiroEscolhido.materiais.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Este roteiro não possui materiais cadastrados.</p>
                  ) : (
                    <ul className="space-y-2">
                      {roteiroEscolhido.materiais.map((m) => (
                        <li key={m.id} className="flex items-center justify-between gap-3 text-sm">
                          <span>
                            {m.produtoNome}
                            <span className="text-muted-foreground">
                              {" "}
                              · necessário: {m.quantidadeNecessaria} · disponível: {m.quantidadeDisponivel}
                            </span>
                          </span>
                          {m.vencido ? (
                            <span className="shrink-0 rounded-full border border-red-200 bg-red-100 px-2 py-0.5 text-xs text-red-600">
                              Vencido
                            </span>
                          ) : !m.disponivel ? (
                            <span className="shrink-0 rounded-full border border-yellow-200 bg-yellow-100 px-2 py-0.5 text-xs text-yellow-700">
                              Indisponível
                            </span>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5">Data</label>
                  <input
                    type="date"
                    value={form.data}
                    onChange={(e) => setForm((p) => ({ ...p, data: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Início</label>
                  <input
                    type="time"
                    max={HORA_LIMITE}
                    value={form.horaInicio}
                    onChange={(e) => setForm((p) => ({ ...p, horaInicio: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5">Fim (até 17h)</label>
                  <input
                    type="time"
                    max={HORA_LIMITE}
                    value={form.horaFim}
                    onChange={(e) => setForm((p) => ({ ...p, horaFim: e.target.value }))}
                    className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              </div>

              {disponibilidade && (
                <div
                  className={`px-4 py-3 rounded-xl border-2 text-sm ${
                    disponibilidade.disponivel
                      ? "bg-green-50 border-green-200 text-green-700"
                      : "bg-yellow-50 border-yellow-200 text-yellow-700"
                  }`}
                >
                  {disponibilidade.disponivel
                    ? "✅ Laboratório disponível neste dia."
                    : `⚠️ ${disponibilidade.mensagem ?? "Já existem horários ocupados neste dia."}`}
                  {disponibilidade.ocupados.length > 0 && (
                    <p className="mt-1 text-xs">
                      Ocupado: {disponibilidade.ocupados.map((o) => `${formatarHora(o.horaInicio)}–${formatarHora(o.horaFim)}`).join(", ")}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1.5">Observação</label>
                <textarea
                  value={form.observacao}
                  onChange={(e) => setForm((p) => ({ ...p, observacao: e.target.value }))}
                  rows={2}
                  className="w-full px-4 py-3 rounded-xl border-2 border-border bg-background focus:outline-none focus:border-primary transition-colors resize-none"
                />
              </div>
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
                {salvando ? "Salvando..." : "Confirmar Agendamento"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
