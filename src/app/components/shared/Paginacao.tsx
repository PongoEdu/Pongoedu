import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/** Quantidade padrão de itens exibidos por página nas listagens. */
export const TAMANHO_PAGINA_PADRAO = 10;

/**
 * Paginação no cliente: renderiza apenas uma fatia da lista, evitando montar centenas de
 * linhas de uma vez. A página volta para a 1ª sempre que `resetKey` muda (busca, filtros...).
 */
export function usePaginacao<T>(itens: T[], tamanho = TAMANHO_PAGINA_PADRAO, resetKey?: unknown) {
  const [pagina, setPagina] = useState(1);

  const total = itens.length;
  const totalPaginas = Math.max(1, Math.ceil(total / tamanho));

  useEffect(() => {
    setPagina(1);
  }, [resetKey]);

  // Se a lista encolher (ex.: item removido), não deixa a página atual além do fim.
  useEffect(() => {
    if (pagina > totalPaginas) setPagina(totalPaginas);
  }, [pagina, totalPaginas]);

  const itensPagina = useMemo(
    () => itens.slice((pagina - 1) * tamanho, pagina * tamanho),
    [itens, pagina, tamanho]
  );

  return { pagina, setPagina, totalPaginas, itensPagina, total, tamanho };
}

interface PaginacaoProps {
  pagina: number;
  totalPaginas: number;
  total: number;
  tamanho?: number;
  onChange: (pagina: number) => void;
  className?: string;
}

function numerosVisiveis(pagina: number, totalPaginas: number): (number | "...")[] {
  if (totalPaginas <= 7) return Array.from({ length: totalPaginas }, (_, i) => i + 1);
  const itens: (number | "...")[] = [1];
  const inicio = Math.max(2, pagina - 1);
  const fim = Math.min(totalPaginas - 1, pagina + 1);
  if (inicio > 2) itens.push("...");
  for (let p = inicio; p <= fim; p++) itens.push(p);
  if (fim < totalPaginas - 1) itens.push("...");
  itens.push(totalPaginas);
  return itens;
}

export function Paginacao({
  pagina,
  totalPaginas,
  total,
  tamanho = TAMANHO_PAGINA_PADRAO,
  onChange,
  className = "",
}: PaginacaoProps) {
  if (total === 0) return null;

  const inicio = (pagina - 1) * tamanho + 1;
  const fim = Math.min(pagina * tamanho, total);

  const botao =
    "min-w-9 h-9 px-3 rounded-lg border-2 text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <div className={`flex flex-col sm:flex-row items-center justify-between gap-3 mt-4 ${className}`}>
      <p className="text-sm text-muted-foreground">
        Mostrando {inicio}–{fim} de {total}
      </p>

      {totalPaginas > 1 && (
        <nav className="flex items-center gap-1" aria-label="Paginação">
          <button
            type="button"
            onClick={() => onChange(pagina - 1)}
            disabled={pagina <= 1}
            className={`${botao} border-border hover:bg-accent flex items-center gap-1`}
            aria-label="Página anterior"
          >
            <ChevronLeft size={16} />
            <span className="hidden sm:inline">Anterior</span>
          </button>

          {numerosVisiveis(pagina, totalPaginas).map((n, i) =>
            n === "..." ? (
              <span key={`e${i}`} className="px-1 text-muted-foreground">
                …
              </span>
            ) : (
              <button
                type="button"
                key={n}
                onClick={() => onChange(n)}
                aria-current={n === pagina ? "page" : undefined}
                className={`${botao} ${
                  n === pagina
                    ? "bg-primary text-primary-foreground border-primary"
                    : "border-border hover:bg-accent"
                }`}
              >
                {n}
              </button>
            )
          )}

          <button
            type="button"
            onClick={() => onChange(pagina + 1)}
            disabled={pagina >= totalPaginas}
            className={`${botao} border-border hover:bg-accent flex items-center gap-1`}
            aria-label="Próxima página"
          >
            <span className="hidden sm:inline">Próxima</span>
            <ChevronRight size={16} />
          </button>
        </nav>
      )}
    </div>
  );
}
