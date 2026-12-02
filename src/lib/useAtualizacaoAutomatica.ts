import { useEffect, useRef } from "react";

/**
 * Chama `atualizar` periodicamente e sempre que a aba volta a ficar visível/focada.
 * Serve para telas que mostram dados alterados por outra pessoa (ex.: a agenda do professor
 * muda para "Preparado" quando o auxiliar conclui a preparação), sem precisar recarregar a página.
 */
export function useAtualizacaoAutomatica(atualizar: () => void, intervaloMs = 30_000) {
  const ultima = useRef(atualizar);
  ultima.current = atualizar;

  useEffect(() => {
    const rodar = () => {
      if (document.visibilityState === "visible") ultima.current();
    };
    const timer = window.setInterval(rodar, intervaloMs);
    document.addEventListener("visibilitychange", rodar);
    window.addEventListener("focus", rodar);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", rodar);
      window.removeEventListener("focus", rodar);
    };
  }, [intervaloMs]);
}
