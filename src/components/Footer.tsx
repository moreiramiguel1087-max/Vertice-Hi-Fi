import { ProductCategory } from '../types';
import { BrandLogo } from './BrandLogo';

interface FooterProps {
  onSelectCategory: (cat: ProductCategory) => void;
}

export function Footer({ onSelectCategory }: FooterProps) {
  return (
    <footer className="bg-[#EAE8E3] border-t border-[#DEDCD6] text-[#52504B]">
      <div className="max-w-[1200px] mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8">
        <div className="md:col-span-5">
          <div className="inline-flex items-center gap-2.5 mb-3">
            <BrandLogo className="w-7 h-7 shrink-0" />
            <p className="font-display text-lg font-semibold text-[#161615]">
              Vértice Hi-Fi
            </p>
          </div>
          <p className="text-sm leading-relaxed max-w-sm">
            Loja independente de equipamentos musicais e alta fidelidade.
            Curadoria técnica, calibração de gira-discos e projetos de audição
            residencial desde 2016.
          </p>
        </div>

        <div className="md:col-span-4 space-y-2 text-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#161615] mb-2">
            Showroom Viana do Castelo
          </p>
          <p>Av. dos Combatentes da Grande Guerra, 142</p>
          <p>4900-563 Viana do Castelo, Portugal</p>
          <p className="font-mono text-xs pt-1 tabular-nums">
            +351 258 482 190 · geral@verticehifi.pt
          </p>
        </div>

        <div className="md:col-span-3 space-y-2 text-sm">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#161615] mb-2">
            Equipamentos
          </p>
          <ul className="space-y-1.5">
            {(
              [
                'Gira-discos',
                'Amplificadores',
                'Colunas',
                'Auscultadores',
                'Estúdio & DAC',
              ] as ProductCategory[]
            ).map((cat) => (
              <li key={cat}>
                <a
                  href="#catalogo"
                  onClick={() => onSelectCategory(cat)}
                  className="hover:text-[#161615] transition-colors"
                >
                  {cat}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="border-t border-[#DEDCD6]">
        <div className="max-w-[1200px] mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#66645E]">
          <span>© 2026 Vértice Hi-Fi, Lda. Todos os direitos reservados.</span>
          <span className="font-mono tabular-nums">
            Garantia 5 Anos · Portugal &amp; União Europeia
          </span>
        </div>
      </div>
    </footer>
  );
}
