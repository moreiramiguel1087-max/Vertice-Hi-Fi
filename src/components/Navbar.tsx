import { LogIn, ShoppingBag, UserCheck } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
  cartCount: number;
  onOpenCart: () => void;
  onOpenAccount: () => void;
  onSelectCategory: (category: 'Sistemas') => void;
}

export function Navbar({
  cartCount,
  onOpenCart,
  onOpenAccount,
  onSelectCategory,
}: NavbarProps) {
  const { user, isSigningIn, signInWithGoogle } = useAuth();

  const handleLoginClick = async () => {
    if (user) {
      onOpenAccount();
      return;
    }
    const loggedUser = await signInWithGoogle();
    if (!loggedUser) {
      onOpenAccount();
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#E6F4EA]/95 backdrop-blur-sm border-b border-[#C6DFCD]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <a
          href="#topo"
          className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-[#161615] whitespace-nowrap shrink-0"
        >
          <BrandLogo className="w-7 h-7 shrink-0" />
          <span>Vértice Hi-Fi</span>
        </a>

        {/* Zone 2: Single-line navigation links */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#2F3E34]"
        >
          <a
            href="#catalogo"
            className="hover:text-[#161615] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Catálogo
          </a>
          <a
            href="#catalogo"
            onClick={() => onSelectCategory('Sistemas')}
            className="hover:text-[#161615] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Sistemas
          </a>
          <a
            href="#sala-audicao"
            className="hover:text-[#161615] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
          >
            Sala de Audição
          </a>
        </nav>

        {/* Zone 3: Cart & Login actions */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Abrir carrinho com ${cartCount} artigos`}
            className="inline-flex items-center gap-2.5 pl-3.5 pr-2 py-1.5 text-xs font-semibold text-[#161615] bg-white border border-[#DEDCD6] hover:border-[#161615] hover:bg-[#F7F7F5] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <ShoppingBag className="w-3.5 h-3.5 text-[#161615]" strokeWidth={1.75} aria-hidden="true" />
            <span>Carrinho</span>
            <span
              className={`inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-[3px] font-mono text-[11px] font-semibold tabular-nums transition-colors ${
                cartCount > 0
                  ? 'bg-[#B45309] text-white'
                  : 'bg-[#EAE8E3] text-[#161615]'
              }`}
            >
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={handleLoginClick}
            disabled={isSigningIn}
            aria-label={user ? 'Abrir conta de cliente' : 'Fazer login'}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
              user
                ? 'bg-white text-[#161615] border border-[#DEDCD6] hover:border-[#161615] hover:bg-[#F7F7F5]'
                : 'bg-[#161615] text-white hover:bg-[#B45309] disabled:opacity-60'
            }`}
          >
            {user ? (
              <>
                <UserCheck className="w-3.5 h-3.5 text-[#15803D]" strokeWidth={1.75} aria-hidden="true" />
                <span>Conta</span>
              </>
            ) : (
              <>
                <LogIn className="w-3.5 h-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>{isSigningIn ? 'A entrar...' : 'Login'}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
