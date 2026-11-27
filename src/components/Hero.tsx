import { ArrowRight } from 'lucide-react';
import { ResilientImage } from './ResilientImage';

interface HeroProps {
  onExploreCatalog: () => void;
}

export function Hero({ onExploreCatalog }: HeroProps) {
  return (
    <section id="topo" className="border-b border-[#DEDCD6] bg-white">
      <div className="max-w-[1200px] mx-auto px-6 py-10 lg:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Editorial Headline & Direct Storefront Action */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium tracking-[0.08em] uppercase text-[#66645E] mb-4">
                Alta Fidelidade &amp; Engenharia Analógica
              </p>

              <h1
                className="font-display font-semibold tracking-tight text-[#161615] leading-[1.06] mb-5"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.5rem)',
                  textWrap: 'balance',
                }}
              >
                Fidelidade sonora absoluta, criada para emocionar.
              </h1>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onExploreCatalog}
                  className="inline-flex items-center gap-2.5 px-6 py-3 text-sm font-semibold text-white bg-[#B45309] hover:bg-[#92400E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <span>Explorar Catálogo</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                </button>

                <a
                  href="#sala-audicao"
                  className="inline-flex items-center px-5 py-3 text-sm font-medium text-[#161615] border border-[#C9C6BE] hover:border-[#161615] rounded-md transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  Marcar Audição
                </a>
              </div>
            </div>

            <div className="mt-10 pt-6 border-t border-[#DEDCD6] flex items-center justify-between text-xs text-[#66645E]">
              <span>Showroom Viana do Castelo</span>
              <span className="font-mono tabular-nums">Ter – Sáb · 10:30 – 19:30</span>
            </div>
          </div>

          {/* Right Column: Full-height architectural listening room photograph */}
          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[300px] lg:min-h-[460px] rounded-md overflow-hidden bg-[#EAE8E3] border border-[#DEDCD6]">
              <ResilientImage
                src="/src/assets/images/hero_hifi_listening_room_1795788772601.jpg"
                alt="Sala de audição com colunas de torre em nogueira, amplificador a válvulas e gira-discos audiófilo"
                className="w-full h-full lg:h-full object-cover"
                fallbackTitle="Sala de Referência Vértice Hi-Fi"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 sm:p-6">
                <p className="text-xs text-[#E5E3DC] font-mono tabular-nums">
                  Conjunto em exposição · Aurum EL34-A + Aurelia TT-1 + Torres Nogueira
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column commitment strip below hero split */}
        <div className="mt-10 pt-8 border-t border-[#DEDCD6] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#66645E] mb-1">
              Garantia Técnica
            </p>
            <p className="text-sm font-semibold text-[#161615] tabular-nums">
              5 Anos em Eletrónica e Colunas
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#66645E] mb-1">
              Calibração Analógica
            </p>
            <p className="text-sm font-semibold text-[#161615]">
              Afinação em Bancada Própria
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#66645E] mb-1">
              Logística Europeia
            </p>
            <p className="text-sm font-semibold text-[#161615] tabular-nums">
              Envio Segurado Grátis &gt; €500
            </p>
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.06em] text-[#66645E] mb-1">
              Audição Privada
            </p>
            <p className="text-sm font-semibold text-[#161615]">
              Sala Tratada por Marcação
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
