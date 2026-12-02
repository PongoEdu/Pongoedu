import { Link } from "react-router";
import { ArrowLeft, Sparkles } from "lucide-react";

/** Destino do botão "Sugerir com IA" enquanto a funcionalidade está em desenvolvimento. */
export function SugestaoIaEmDesenvolvimento() {
  return (
    <div className="p-6 max-w-3xl mx-auto">
      <Link
        to="/professor/roteiros"
        className="mb-6 inline-flex items-center gap-2 text-muted-foreground no-underline hover:text-foreground"
      >
        <ArrowLeft size={20} />
        Voltar aos roteiros
      </Link>

      <div className="mb-8">
        <div className="mb-2 flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-primary" />
          <h1 className="text-3xl">Sugestão de roteiro com IA</h1>
        </div>
        <p className="text-muted-foreground">Receba um roteiro de prática completo a partir de um tema.</p>
      </div>

      <div className="rounded-2xl border-2 border-border bg-card p-12 text-center">
        <Sparkles className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h2 className="mb-2 text-xl text-muted-foreground">Funcionalidade em desenvolvimento</h2>
        <p className="mb-8 text-muted-foreground">
          A sugestão de roteiros com inteligência artificial ainda está sendo construída e estará disponível em breve.
          Por enquanto, você pode criar seu roteiro manualmente.
        </p>
        <Link
          to="/professor/roteiros"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-primary-foreground no-underline shadow-lg"
        >
          Voltar aos roteiros
        </Link>
      </div>
    </div>
  );
}
