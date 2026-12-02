import { useEffect, useState } from "react";
import { Link } from "react-router";
import { CalendarCheck, ClipboardCheck } from "lucide-react";
import { toast } from "sonner";
import { agendamentosApi } from "../../../lib/api/agendamentos";
import { useAtualizacaoAutomatica } from "../../../lib/useAtualizacaoAutomatica";
import { mensagemDeErro } from "../../auth/AuthContext";
import { AlternadorVisao, CalendarioSemanal, ModalAgendamento } from "../agenda/CalendarioSemanal";
import { Paginacao, usePaginacao } from "../shared/Paginacao";
import type { AgendamentoResponse, SituacaoAgendamento } from "../../../lib/api/types";
import { formatarData, formatarIntervaloHoras } from "../../../lib/formatacao";

const situacaoBadge: Record<SituacaoAgendamento, { label: string; color: string }> = {
  AGENDADO: { label: "Agendado", color: "bg-blue-100 text-blue-700 border-blue-200" },
  PREPARADO: { label: "Preparado", color: "bg-purple-100 text-purple-700 border-purple-200" },
  REALIZADO: { label: "Realizado", color: "bg-green-100 text-green-700 border-green-200" },
  CANCELADO: { label: "Cancelado", color: "bg-gray-100 text-gray-600 border-gray-200" },
};

export function AgendaAuxiliar() {
  const [agendamentos, setAgendamentos] = useState<AgendamentoResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [visao, setVisao] = useState<"calendario" | "lista">("calendario");
  const [selecionado, setSelecionado] = useState<AgendamentoResponse | null>(null);

  useEffect(() => {
    fetchAgendamentos();
  }, []);

  const fetchAgendamentos = async () => {
    setLoading(true);
    try {
      const data = await agendamentosApi.listar();
      setAgendamentos(data);
    } catch (err) {
      toast.error(mensagemDeErro(err, "Erro ao buscar a agenda do laboratório."));
    } finally {
      setLoading(false);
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

  const [filtroSituacao, setFiltroSituacao] = useState<"todas" | SituacaoAgendamento>("todas");
  const filtrados = agendamentos.filter((a) => filtroSituacao === "todas" || a.situacao === filtroSituacao);
  const { pagina, setPagina, totalPaginas, itensPagina, total, tamanho } = usePaginacao(filtrados, 10, filtroSituacao);

  return (
    <div className="p-6">
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4">
       <div>
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-3xl">Agenda</h1>
        </div>
        <p className="text-muted-foreground">Visualize todos os agendamentos de práticas solicitados pelos professores.</p>
       </div>
        <AlternadorVisao valor={visao} onChange={setVisao} />
      </div>

      {visao === "calendario" ? (
        <CalendarioSemanal
          agendamentos={agendamentos}
          mostrarProfessor
          carregando={loading}
          onSelecionar={setSelecionado}
        />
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
                  <th className="px-6 py-4 text-left text-sm font-medium">Professor</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Laboratório</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Roteiro</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Situação</th>
                  <th className="px-6 py-4 text-left text-sm font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
                      Carregando...
                    </td>
                  </tr>
                ) : filtrados.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground">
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
                      <td className="px-6 py-4 text-sm">{a.professorNome}</td>
                      <td className="px-6 py-4 text-sm">{a.laboratorioNome}</td>
                      <td className="px-6 py-4 text-sm">{a.roteiroTitulo}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${situacaoBadge[a.situacao].color}`}>
                          {situacaoBadge[a.situacao].label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {(a.situacao === "AGENDADO" || a.situacao === "PREPARADO") && (
                          <Link
                            to={`/auxiliar/agendamentos/${a.id}/preparar`}
                            className="flex items-center gap-1.5 text-sm text-primary hover:underline"
                          >
                            <ClipboardCheck size={16} />
                            Preparar
                          </Link>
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
          mostrarProfessor
          onFechar={() => setSelecionado(null)}
          acoes={
            (selecionado.situacao === "AGENDADO" || selecionado.situacao === "PREPARADO") && (
              <Link
                to={`/auxiliar/agendamentos/${selecionado.id}/preparar`}
                className="inline-flex h-[42px] items-center gap-2 rounded-xl px-5 text-[13px] text-white no-underline"
                style={{ background: "var(--green)", fontWeight: 700 }}
              >
                <ClipboardCheck size={16} />
                {selecionado.situacao === "AGENDADO" ? "Preparar prática" : "Ver preparação"}
              </Link>
            )
          }
        />
      )}
    </div>
  );
}
