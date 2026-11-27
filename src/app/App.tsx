import { useEffect } from "react";
import { RouterProvider } from "react-router";
import { Toaster } from "sonner";
import { router } from "./routes";
import { AuthProvider } from "./auth/AuthContext";

export default function App() {
  // Ao navegar para outra tela (clique em link/botão), abre sempre no topo da janela.
  // Voltar/avançar do navegador (POP) mantém a posição de rolagem anterior.
  useEffect(() => {
    let ultimoCaminho = router.state.location.pathname;
    return router.subscribe((estado) => {
      const mudouDeTela = estado.location.pathname !== ultimoCaminho;
      ultimoCaminho = estado.location.pathname;
      if (mudouDeTela && estado.historyAction !== "POP") {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
      }
    });
  }, []);

  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <Toaster position="top-center" richColors />
    </AuthProvider>
  );
}