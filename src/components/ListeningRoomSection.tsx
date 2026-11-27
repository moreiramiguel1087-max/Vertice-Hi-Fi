import { FormEvent, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { ListeningBooking } from '../types';
import { ResilientImage } from './ResilientImage';

export function ListeningRoomSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [systemFocus, setSystemFocus] = useState('Vinil & Amplificação a Válvulas');
  const [roomArea, setRoomArea] = useState('20 m² – 35 m²');
  const [dateSlot, setDateSlot] = useState('Sexta-feira · 16:00');
  const [booking, setBooking] = useState<ListeningBooking | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;

    const refNumber = `AUD-${Math.floor(1000 + Math.random() * 9000)}`;
    setBooking({
      reference: refNumber,
      name: name.trim(),
      email: email.trim(),
      systemFocus,
      roomArea,
      dateSlot,
    });
  };

  return (
    <section
      id="sala-audicao"
      className="bg-[#141413] text-[#F5F5F3] py-16 lg:py-24 border-t border-[#262523]"
    >
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Listening Room Story, Workshop & Proof */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#A8A49B] mb-3">
                Showroom Viana do Castelo
              </p>
              <h2
                className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white mb-4"
                style={{ textWrap: 'balance' }}
              >
                Sala de Audição Privada e Oficina Técnica
              </h2>
              <p className="text-[15px] leading-[1.7] text-[#C8C4BA] max-w-[60ch]">
                Nenhum equipamento de referência deve ser escolhido apenas por
                especificações em papel. Traga os seus discos em vinil ou
                ficheiros em alta resolução e escute combinações reais numa sala
                com tratamento acústico dedicado.
              </p>
            </div>

            <div className="aspect-[16/9] rounded-md overflow-hidden border border-[#2C2B28] bg-[#1D1C1A]">
              <ResilientImage
                src="/src/assets/images/listening_room_acoustic_1795788775682.jpg"
                alt="Sala de audição privada da Vértice Hi-Fi com difusores acústicos em carvalho, estante de vinil e colunas de referência"
                className="w-full h-full object-cover"
                fallbackTitle="Sala de Audição Vértice Hi-Fi"
              />
            </div>

            {/* Workshop Pillars */}
            <div id="oficina" className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-2">
              <div className="border-t border-[#2C2B28] pt-4">
                <h3 className="text-sm font-semibold text-white mb-1.5">
                  01. Bancada Analógica
                </h3>
                <p className="text-xs leading-relaxed text-[#A8A49B]">
                  Montagem e alinhamento de células MC/MM com osciloscópio e
                  disco de teste.
                </p>
              </div>
              <div className="border-t border-[#2C2B28] pt-4">
                <h3 className="text-sm font-semibold text-white mb-1.5">
                  02. Válvulas &amp; Bias
                </h3>
                <p className="text-xs leading-relaxed text-[#A8A49B]">
                  Emparelhamento por curva de transcondutância e ajuste de bias
                  em amplificadores Classe A.
                </p>
              </div>
              <div className="border-t border-[#2C2B28] pt-4">
                <h3 className="text-sm font-semibold text-white mb-1.5">
                  03. Acústica Doméstica
                </h3>
                <p className="text-xs leading-relaxed text-[#A8A49B]">
                  Levantamento de tempo de reverberação e posicionamento de
                  colunas no seu domicílio.
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Private Listening Session Booking */}
          <div className="lg:col-span-5 bg-[#1C1B19] border border-[#2C2B28] rounded-md p-6 sm:p-8">
            <h3 className="font-display text-xl font-semibold text-white mb-2">
              Agendar Sessão de Audição
            </h3>
            <p className="text-sm text-[#A8A49B] mb-6">
              Sessões individuais de 60 minutos, gratuitas e sem compromisso.
              Preparamos o sistema antes da sua chegada.
            </p>

            {booking ? (
              <div className="bg-[#141413] border border-[#34322F] rounded-md p-6 space-y-4">
                <div className="flex items-center gap-2.5 text-[#F59E0B]">
                  <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                  <span className="text-sm font-semibold">
                    Marcação Registada · {booking.reference}
                  </span>
                </div>

                <p className="text-sm text-[#D5D1C8] leading-relaxed">
                  Obrigado, {booking.name}. A nossa sala estará reservada para
                  a sua audição com o conjunto preparado.
                </p>

                <dl className="space-y-2 pt-3 border-t border-[#2C2B28] text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A8A49B]">Conjunto</dt>
                    <dd className="text-white font-medium text-right">
                      {booking.systemFocus}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A8A49B]">Dimensão da Sala</dt>
                    <dd className="text-white font-mono text-right">
                      {booking.roomArea}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A8A49B]">Horário</dt>
                    <dd className="text-white font-mono text-right">
                      {booking.dateSlot}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#A8A49B]">Contacto</dt>
                    <dd className="text-white text-right truncate">
                      {booking.email}
                    </dd>
                  </div>
                </dl>

                <button
                  type="button"
                  onClick={() => {
                    setBooking(null);
                    setName('');
                    setEmail('');
                  }}
                  className="w-full mt-2 px-4 py-2.5 text-xs font-medium text-[#E5E3DC] border border-[#3B3935] hover:border-white rounded-md transition-colors cursor-pointer min-h-[40px]"
                >
                  Agendar Nova Sessão
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label
                    htmlFor="booking-system"
                    className="block text-xs font-medium text-[#C8C4BA] mb-1.5"
                  >
                    Sistema de Interesse
                  </label>
                  <select
                    id="booking-system"
                    value={systemFocus}
                    onChange={(e) => setSystemFocus(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#141413] border border-[#34322F] rounded-md text-white focus:border-[#B45309] min-h-[44px]"
                  >
                    <option>Vinil &amp; Amplificação a Válvulas</option>
                    <option>Monitores de Estúdio &amp; Conversor R2R</option>
                    <option>Auscultadores Planares de Referência</option>
                    <option>Sistema Completo Sala Residencial</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="booking-area"
                      className="block text-xs font-medium text-[#C8C4BA] mb-1.5"
                    >
                      Área da sua Sala
                    </label>
                    <select
                      id="booking-area"
                      value={roomArea}
                      onChange={(e) => setRoomArea(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#141413] border border-[#34322F] rounded-md text-white focus:border-[#B45309] min-h-[44px]"
                    >
                      <option>Até 20 m²</option>
                      <option>20 m² – 35 m²</option>
                      <option>35 m² – 60 m²</option>
                      <option>Estúdio Dedicado</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-slot"
                      className="block text-xs font-medium text-[#C8C4BA] mb-1.5"
                    >
                      Horário Preferencial
                    </label>
                    <select
                      id="booking-slot"
                      value={dateSlot}
                      onChange={(e) => setDateSlot(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#141413] border border-[#34322F] rounded-md text-white focus:border-[#B45309] min-h-[44px]"
                    >
                      <option>Quinta-feira · 11:00</option>
                      <option>Sexta-feira · 16:00</option>
                      <option>Sábado · 11:30</option>
                      <option>Sábado · 17:00</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-xs font-medium text-[#C8C4BA] mb-1.5"
                  >
                    Nome Completo
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex: Marta Almeida"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#141413] border border-[#34322F] rounded-md text-white placeholder:text-[#66645E] focus:border-[#B45309] min-h-[44px]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="booking-email"
                    className="block text-xs font-medium text-[#C8C4BA] mb-1.5"
                  >
                    Endereço de Email
                  </label>
                  <input
                    id="booking-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="marta@exemplo.pt"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#141413] border border-[#34322F] rounded-md text-white placeholder:text-[#66645E] focus:border-[#B45309] min-h-[44px]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#B45309] hover:bg-[#92400E] rounded-md transition-colors cursor-pointer min-h-[44px]"
                >
                  Confirmar Sessão Privada
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
