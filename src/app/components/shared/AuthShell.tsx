import type { ReactNode } from "react";
import { Link } from "react-router";
import { House } from "lucide-react";
import { BrandLogo, MascotLogo } from "../mascot-logo";
import { FundoDecorativo } from "./FundoDecorativo";

const GREEN = "var(--green)";
const PURPLE = "var(--purple)";
const DARK = "#111827";
const MUTED = "#74829c";

export const authInputClass =
  "w-full h-[56px] rounded-[16px] border border-[#d9e1ef] bg-white px-4 text-[15px] outline-none transition focus:border-brand-purple focus:shadow-[0_0_0_4px_rgba(124,60,255,0.08)] disabled:bg-[#f4f6fb] disabled:text-[#74829c]";

export const authButtonClass =
  "flex h-[56px] w-full items-center justify-center gap-2.5 rounded-[16px] border-0 text-base text-white shadow-[0_16px_32px_rgba(8,179,71,0.28)] transition hover:-translate-y-0.5 disabled:opacity-60 disabled:hover:translate-y-0";

export const authButtonStyle = { fontWeight: 800, background: "linear-gradient(135deg, #06b347, #009f3c)" };

/** Moldura das telas públicas de conta (esqueci a senha, definir senha), no mesmo visual do login. */
export function AuthShell({
  titulo,
  descricao,
  children,
}: {
  titulo: string;
  descricao?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col overflow-x-hidden bg-page-bg">
      <header className="sticky top-0 z-50 border-b border-brand-line bg-white/95 backdrop-blur-[14px]">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center gap-5 px-3 py-5 sm:px-4 md:flex-row md:justify-between md:py-3">
          <Link to="/" className="no-underline">
            <BrandLogo subtitle="Laboratórios Educacionais" />
          </Link>
          <Link
            to="/"
            className="flex items-center gap-2 font-semibold text-[#4b5563] no-underline hover:text-[#111827]"
          >
            <House size={20} />
            Página inicial
          </Link>
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center overflow-hidden px-5 py-20">
        <FundoDecorativo />
        <div className="relative z-[2] w-full max-w-[520px] rounded-[34px] border border-[#e7ecf5] bg-white px-6 py-[29px] shadow-[0_30px_60px_rgba(25,33,61,0.08)] md:px-12 md:py-11">
          <div className="mx-auto mb-2.5 flex justify-center">
            <MascotLogo size={90} />
          </div>
          <h2 className="mb-3 text-center text-[34px] font-black leading-none md:text-[42px]" style={{ fontWeight: 900 }}>
            <span style={{ color: GREEN }}>Pongo</span>
            <span style={{ color: PURPLE }}>Edu</span>
          </h2>
          <h3 className="mb-2 text-center text-[20px] leading-tight md:text-[24px]" style={{ fontWeight: 800, color: DARK }}>
            {titulo}
          </h3>
          {descricao && (
            <p className="mb-8 text-center text-[15px]" style={{ color: MUTED }}>
              {descricao}
            </p>
          )}
          {children}
        </div>
      </main>

      <footer className="border-t border-brand-line bg-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-center px-4 py-5">
          <small className="text-sm" style={{ color: MUTED }}>
            © 2026 PongoEdu. Todos os direitos reservados.
          </small>
        </div>
      </footer>
    </div>
  );
}

export function AuthErro({ mensagem }: { mensagem: string }) {
  return (
    <div
      role="alert"
      className="mb-6 flex items-start gap-2.5 rounded-xl border border-[#fecaca] bg-[#fff0f0] px-4 py-3 text-sm"
      style={{ color: "#b91c1c", fontWeight: 600 }}
    >
      <span className="material-symbols-rounded !text-[20px]">error</span>
      <span>{mensagem}</span>
    </div>
  );
}
