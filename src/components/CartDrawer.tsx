import { FormEvent, useEffect, useState } from 'react';
import {
  X,
  Minus,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowLeft,
  Lock,
  LogOut,
  UserCheck,
} from 'lucide-react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { CartItem, OrderConfirmation, PersistedOrder } from '../types';
import { formatEur } from './CatalogSection';
import { ResilientImage } from './ResilientImage';
import { useAuth } from '../context/AuthContext';
import {
  createAuthenticatedOrder,
  db,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

interface CartDrawerProps {
  isOpen: boolean;
  initialView: 'cart' | 'account';
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onClearCart: () => void;
}

const FREE_SHIPPING_THRESHOLD = 500;
const STANDARD_SHIPPING_FEE = 25;

export function CartDrawer({
  isOpen,
  initialView,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}: CartDrawerProps) {
  const {
    user,
    authReady,
    isSigningIn,
    authError,
    clearAuthError,
    signInWithGoogle,
    signOutUser,
  } = useAuth();

  const [step, setStep] = useState<'cart' | 'auth-gate' | 'checkout' | 'confirmed' | 'account'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Pagamento na Entrega (Cobrança)');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [orderConfirmation, setOrderConfirmation] = useState<OrderConfirmation | null>(null);
  const [orders, setOrders] = useState<PersistedOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  // Sync initial view when opening drawer
  useEffect(() => {
    if (isOpen) {
      setStep(initialView);
      setCheckoutError(null);
      clearAuthError();
    }
  }, [isOpen, initialView]);

  // Pre-fill customer name from authenticated Google profile
  useEffect(() => {
    if (user?.displayName && !customerName) {
      setCustomerName(user.displayName);
    }
  }, [user, customerName]);

  // Real-time orders listener for authenticated user
  useEffect(() => {
    if (!authReady || !user) {
      setOrders([]);
      setOrdersLoading(false);
      return;
    }

    setOrdersLoading(true);
    const ordersPath = 'orders';
    const q = query(
      collection(db, ordersPath),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetched: PersistedOrder[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const createdTs = data.createdAt;
          const createdAtMs =
            createdTs && typeof createdTs.toMillis === 'function'
              ? createdTs.toMillis()
              : Date.now();
          return {
            id: docSnap.id,
            orderNumber: String(data.orderNumber || ''),
            userId: String(data.userId || ''),
            customerName: String(data.customerName || ''),
            customerEmail: String(data.customerEmail || ''),
            phone: String(data.phone || ''),
            address: String(data.address || ''),
            postalCode: String(data.postalCode || ''),
            paymentMethod: String(data.paymentMethod || ''),
            itemLines: Array.isArray(data.itemLines)
              ? data.itemLines.map(String)
              : [],
            totalEur: Number(data.totalEur || 0),
            status: (data.status as PersistedOrder['status']) || 'Em Preparação',
            createdAtMs,
          };
        });
        fetched.sort((a, b) => b.createdAtMs - a.createdAtMs);
        setOrders(fetched);
        setOrdersLoading(false);
      },
      (error) => {
        setOrdersLoading(false);
        handleFirestoreError(error, OperationType.LIST, ordersPath);
      }
    );

    return () => unsubscribe();
  }, [authReady, user]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.priceEur * item.quantity,
    0
  );
  const qualifiesForFreeShipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0;
  const shippingCost = qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
  const total = subtotal + shippingCost;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);

  const handleProceedToCheckout = () => {
    setCheckoutError(null);
    if (!user) {
      setStep('auth-gate');
      return;
    }
    setStep('checkout');
  };

  const handleLoginAndProceed = async () => {
    const loggedUser = await signInWithGoogle();
    if (loggedUser) {
      if (items.length > 0 && step === 'auth-gate') {
        setStep('checkout');
      }
    }
  };

  const handleCheckoutSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) {
      setStep('auth-gate');
      return;
    }
    if (!customerName.trim() || !phone.trim() || !address.trim() || !postalCode.trim()) {
      return;
    }

    setIsSubmitting(true);
    setCheckoutError(null);
    const orderNum = `#AA-${Math.floor(1040 + Math.random() * 8900)}`;

    try {
      await createAuthenticatedOrder({
        user,
        orderNumber: orderNum,
        customerName: customerName.trim(),
        phone: phone.trim(),
        address: address.trim(),
        postalCode: postalCode.trim(),
        paymentMethod,
        items,
        totalEur: total,
      });

      setOrderConfirmation({
        orderNumber: orderNum,
        customerName: customerName.trim(),
        paymentMethod,
        totalEur: total,
        shippingAddress: `${address.trim()}, ${postalCode.trim()}`,
        estimatedDelivery: '2 a 4 dias úteis (Transporte Segurado)',
        items: [...items],
      });
      onClearCart();
      setStep('confirmed');
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : 'Não foi possível registar a encomenda. Tente novamente.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('cart');
      setOrderConfirmation(null);
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Carrinho e Conta de Cliente"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-md bg-white h-full flex flex-col border-l border-[#DEDCD6] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 bg-white border-b border-[#DEDCD6] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            {(step === 'checkout' || step === 'auth-gate') && (
              <button
                type="button"
                onClick={() => setStep('cart')}
                aria-label="Voltar ao carrinho"
                className="p-1.5 -ml-1.5 text-[#52504B] hover:text-[#161615] rounded-md cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-semibold text-[#161615]">
              {step === 'cart' && 'Carrinho de Compras'}
              {step === 'auth-gate' && 'Iniciar Sessão'}
              {step === 'checkout' && 'Finalizar Encomenda'}
              {step === 'confirmed' && 'Encomenda Confirmada'}
              {step === 'account' && 'Conta & Encomendas'}
            </h2>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar painel"
            className="p-2 text-[#52504B] hover:text-[#161615] hover:bg-[#EAE8E3] rounded-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Navigation Tabs (Carrinho / Conta) */}
        {step !== 'confirmed' && (
          <div className="px-6 py-2.5 bg-[#FAFAFA] border-b border-[#DEDCD6] flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setStep('cart')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                step === 'cart' || step === 'checkout' || step === 'auth-gate'
                  ? 'bg-[#161615] text-white'
                  : 'text-[#52504B] hover:text-[#161615]'
              }`}
            >
              Carrinho ({items.reduce((acc, i) => acc + i.quantity, 0)})
            </button>
            <button
              type="button"
              onClick={() => setStep('account')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                step === 'account'
                  ? 'bg-[#161615] text-white'
                  : 'text-[#52504B] hover:text-[#161615]'
              }`}
            >
              {user ? 'Conta & Encomendas' : 'Entrar / Conta'}
            </button>
          </div>
        )}

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {step === 'account' ? (
            <div className="space-y-6">
              {user ? (
                <>
                  <div className="border border-[#DEDCD6] rounded-md p-4 space-y-3">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <UserCheck
                          className="w-4 h-4 text-[#15803D] shrink-0"
                          strokeWidth={1.75}
                        />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#161615] truncate">
                            {user.displayName || 'Cliente Autenticado'}
                          </p>
                          <p className="text-xs text-[#66645E] truncate">
                            {user.email}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={signOutUser}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#52504B] hover:text-[#161615] border border-[#DEDCD6] rounded-md transition-colors shrink-0 cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sair</span>
                      </button>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#66645E] mb-3">
                      Histórico de Encomendas
                    </h3>
                    {ordersLoading ? (
                      <p className="text-sm text-[#66645E]">A carregar encomendas...</p>
                    ) : orders.length === 0 ? (
                      <div className="border border-[#DEDCD6] rounded-md p-5 text-center">
                        <p className="text-sm text-[#52504B]">
                          Ainda não tem encomendas registadas nesta conta.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {orders.map((ord) => (
                          <div
                            key={ord.id}
                            className="border border-[#DEDCD6] rounded-md p-4 space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-mono text-xs font-semibold text-[#161615]">
                                {ord.orderNumber}
                              </span>
                              <span className="text-xs font-medium text-[#15803D]">
                                {ord.status}
                              </span>
                            </div>
                            <ul className="space-y-1 text-xs text-[#52504B]">
                              {ord.itemLines.map((line, idx) => (
                                <li key={idx} className="truncate">
                                  {line}
                                </li>
                              ))}
                            </ul>
                            <div className="pt-2 border-t border-[#EAE8E3] flex items-center justify-between text-xs">
                              <span className="text-[#66645E]">
                                {ord.paymentMethod}
                              </span>
                              <span className="font-mono font-semibold text-[#161615] tabular-nums">
                                {formatEur(ord.totalEur)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="border border-[#DEDCD6] rounded-md p-6 space-y-4">
                  <div className="flex items-center gap-2.5 text-[#161615]">
                    <Lock className="w-4 h-4 text-[#B45309]" strokeWidth={1.75} />
                    <h3 className="font-display text-base font-semibold">
                      Autenticação de Cliente
                    </h3>
                  </div>
                  <p className="text-sm text-[#52504B] leading-relaxed">
                    Inicie sessão com a sua conta Google para finalizar compras,
                    registar a garantia técnica de 5 anos e acompanhar as suas
                    encomendas.
                  </p>
                  {authError && (
                    <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
                      {authError}
                    </p>
                  )}
                  <button
                    type="button"
                    disabled={isSigningIn}
                    onClick={signInWithGoogle}
                    className="w-full px-4 py-3 text-sm font-semibold text-white bg-[#161615] hover:bg-[#B45309] disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-[44px]"
                  >
                    {isSigningIn ? 'A autenticar...' : 'Entrar com Google'}
                  </button>
                </div>
              )}
            </div>
          ) : step === 'auth-gate' ? (
            <div className="border border-[#DEDCD6] rounded-md p-6 space-y-5">
              <div className="flex items-center gap-2.5 text-[#161615]">
                <Lock className="w-5 h-5 text-[#B45309] shrink-0" strokeWidth={1.75} />
                <h3 className="font-display text-base font-semibold">
                  Login Obrigatório para Compras
                </h3>
              </div>

              <p className="text-sm text-[#52504B] leading-relaxed">
                Para concluir a compra dos equipamentos no seu carrinho e
                associar a garantia de 5 anos ao seu perfil, é necessário iniciar
                sessão.
              </p>

              <div className="border-t border-[#EAE8E3] pt-4 text-xs text-[#52504B] flex justify-between">
                <span>Resumo do Carrinho</span>
                <span className="font-mono font-semibold text-[#161615] tabular-nums">
                  {items.reduce((sum, i) => sum + i.quantity, 0)} artigo(s) · {formatEur(total)}
                </span>
              </div>

              {authError && (
                <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
                  {authError}
                </p>
              )}

              <button
                type="button"
                disabled={isSigningIn}
                onClick={handleLoginAndProceed}
                className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#B45309] hover:bg-[#92400E] disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-[44px]"
              >
                {isSigningIn
                  ? 'A iniciar sessão...'
                  : 'Entrar com Google e Continuar'}
              </button>
            </div>
          ) : step === 'confirmed' && orderConfirmation ? (
            <div className="bg-white border border-[#DEDCD6] rounded-md p-6 space-y-5">
              <div className="flex items-center gap-2.5 text-[#15803D]">
                <CheckCircle2 className="w-5 h-5 shrink-0" strokeWidth={1.75} />
                <span className="text-sm font-semibold">
                  Encomenda {orderConfirmation.orderNumber} Confirmada — Em Preparação
                </span>
              </div>

              <p className="text-sm text-[#52504B] leading-relaxed">
                Obrigado, {orderConfirmation.customerName}. A sua encomenda foi
                registada na sua conta e encontra-se em verificação técnica antes
                da expedição.
              </p>

              <dl className="space-y-2.5 pt-4 border-t border-[#EAE8E3] text-xs">
                <div className="flex justify-between gap-4">
                  <dt className="text-[#66645E]">Método de Pagamento</dt>
                  <dd className="text-[#161615] font-medium text-right">
                    {orderConfirmation.paymentMethod}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#66645E]">Morada de Entrega</dt>
                  <dd className="text-[#161615] text-right">
                    {orderConfirmation.shippingAddress}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#66645E]">Previsão de Entrega</dt>
                  <dd className="text-[#161615] font-mono text-right">
                    {orderConfirmation.estimatedDelivery}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pt-2 border-t border-[#EAE8E3] text-sm font-semibold">
                  <dt className="text-[#161615]">Total</dt>
                  <dd className="text-[#161615] tabular-nums">
                    {formatEur(orderConfirmation.totalEur)}
                  </dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-[#EAE8E3]">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#66645E] mb-2">
                  Artigos Incluídos
                </p>
                <ul className="space-y-2">
                  {orderConfirmation.items.map((item) => (
                    <li
                      key={`${item.product.id}-${item.variant}`}
                      className="flex justify-between text-xs text-[#161615]"
                    >
                      <span className="truncate pr-3">
                        {item.quantity}× {item.product.name} ({item.variant})
                      </span>
                      <span className="font-mono tabular-nums shrink-0">
                        {formatEur(item.product.priceEur * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setStep('account')}
                className="w-full px-4 py-3 text-sm font-semibold text-white bg-[#161615] hover:bg-[#B45309] rounded-md transition-colors cursor-pointer min-h-[44px]"
              >
                Ver As Minhas Encomendas
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <p className="font-display text-base font-semibold text-[#161615] mb-2">
                O seu carrinho está vazio
              </p>
              <p className="text-sm text-[#66645E] max-w-xs mb-6">
                Explore os nossos gira-discos, amplificadores a válvulas e
                colunas de referência para iniciar a sua encomenda.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 text-xs font-semibold text-white bg-[#161615] hover:bg-[#B45309] rounded-md transition-colors cursor-pointer min-h-[40px]"
              >
                Explorar Equipamentos
              </button>
            </div>
          ) : step === 'cart' ? (
            <div className="space-y-4">
              {/* Account Status Notice */}
              {user ? (
                <div className="border border-[#DEDCD6] rounded-md px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-[#52504B] truncate">
                    Sessão: <strong className="text-[#161615]">{user.email}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep('account')}
                    className="text-[#B45309] font-medium hover:underline shrink-0 ml-2 cursor-pointer"
                  >
                    Conta
                  </button>
                </div>
              ) : (
                <div className="border border-[#DEDCD6] rounded-md px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs">
                  <span className="text-[#52504B]">
                    Requer início de sessão para comprar
                  </span>
                  <button
                    type="button"
                    onClick={signInWithGoogle}
                    disabled={isSigningIn}
                    className="text-[#B45309] font-semibold hover:underline shrink-0 cursor-pointer"
                  >
                    {isSigningIn ? 'A entrar...' : 'Entrar'}
                  </button>
                </div>
              )}

              {/* Free shipping indicator */}
              <div className="bg-white border border-[#DEDCD6] rounded-md p-3.5 text-xs">
                {qualifiesForFreeShipping ? (
                  <p className="text-[#15803D] font-medium">
                    Transporte segurado gratuito incluído nesta encomenda.
                  </p>
                ) : (
                  <p className="text-[#52504B]">
                    Faltam{' '}
                    <span className="font-semibold text-[#161615] tabular-nums">
                      {formatEur(remainingForFreeShipping)}
                    </span>{' '}
                    para envio segurado gratuito.
                  </p>
                )}
              </div>

              {/* Itemized List */}
              {items.map((item) => (
                <div
                  key={`${item.product.id}-${item.variant}`}
                  className="bg-white border border-[#DEDCD6] rounded-md p-4 flex gap-4"
                >
                  <div className="w-20 h-16 rounded bg-[#EAE8E3] overflow-hidden shrink-0">
                    <ResilientImage
                      src={item.product.image}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#161615] leading-snug truncate">
                        {item.product.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          onRemoveItem(item.product.id, item.variant)
                        }
                        aria-label={`Remover ${item.product.name}`}
                        className="text-[#78756E] hover:text-[#B91C1C] p-1 transition-colors cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-[#66645E] mb-3">{item.variant}</p>

                    <div className="flex items-center justify-between">
                      <div className="inline-flex items-center border border-[#DEDCD6] rounded-md">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.variant, -1)
                          }
                          aria-label="Diminuir quantidade"
                          className="p-1.5 text-[#161615] hover:bg-[#EAE8E3] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-2.5 text-xs font-mono tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.product.id, item.variant, 1)
                          }
                          aria-label="Aumentar quantidade"
                          className="p-1.5 text-[#161615] hover:bg-[#EAE8E3] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-sm font-semibold text-[#161615] tabular-nums">
                        {formatEur(item.product.priceEur * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {user && (
                <div className="bg-[#FAFAFA] border border-[#DEDCD6] rounded-md p-3.5 flex items-center gap-2 text-xs text-[#161615]">
                  <UserCheck className="w-4 h-4 text-[#15803D] shrink-0" />
                  <span className="truncate">
                    Comprador verificado: <strong>{user.email}</strong>
                  </span>
                </div>
              )}

              <div className="bg-white border border-[#DEDCD6] rounded-md p-4 text-xs text-[#52504B] space-y-1">
                <p className="font-semibold text-[#161615]">
                  Condições de Entrega &amp; Pagamento
                </p>
                <p>
                  Aceitamos Pagamento na Entrega (até €3.500), MB WAY e Cartão.
                  Envio com seguro integral de transporte.
                </p>
              </div>

              {checkoutError && (
                <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] border border-[#FECACA] rounded-md p-3">
                  {checkoutError}
                </p>
              )}

              <div>
                <label
                  htmlFor="co-name"
                  className="block text-xs font-medium text-[#52504B] mb-1.5"
                >
                  Nome Completo
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Ex: Diogo Ferreira"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DEDCD6] rounded-md text-[#161615] min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="co-phone"
                  className="block text-xs font-medium text-[#52504B] mb-1.5"
                >
                  Telefone de Contacto
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  minLength={6}
                  maxLength={30}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+351 912 345 678"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DEDCD6] rounded-md text-[#161615] min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="co-address"
                  className="block text-xs font-medium text-[#52504B] mb-1.5"
                >
                  Morada de Entrega
                </label>
                <input
                  id="co-address"
                  type="text"
                  required
                  minLength={4}
                  maxLength={200}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Rua, número e andar"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DEDCD6] rounded-md text-[#161615] min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="co-postal"
                  className="block text-xs font-medium text-[#52504B] mb-1.5"
                >
                  Código Postal &amp; Localidade
                </label>
                <input
                  id="co-postal"
                  type="text"
                  required
                  minLength={4}
                  maxLength={60}
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="Ex: 4900-563 Viana do Castelo"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DEDCD6] rounded-md text-[#161615] min-h-[44px]"
                />
              </div>

              <div>
                <label
                  htmlFor="co-payment"
                  className="block text-xs font-medium text-[#52504B] mb-1.5"
                >
                  Método de Pagamento
                </label>
                <select
                  id="co-payment"
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#DEDCD6] rounded-md text-[#161615] min-h-[44px]"
                >
                  <option>Pagamento na Entrega (Cobrança)</option>
                  <option>MB WAY</option>
                  <option>Cartão de Crédito / Débito</option>
                  <option>Transferência Bancária SEPA</option>
                </select>
              </div>
            </form>
          )}
        </div>

        {/* Drawer Footer Totals & Action */}
        {items.length > 0 && (step === 'cart' || step === 'checkout') && (
          <div className="p-6 bg-white border-t border-[#DEDCD6] space-y-4 shrink-0">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#52504B]">
                <span>Subtotal (IVA incluído)</span>
                <span className="font-mono tabular-nums">{formatEur(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#52504B]">
                <span>Transporte Segurado</span>
                <span className="font-mono tabular-nums">
                  {shippingCost === 0 ? 'Gratuito' : formatEur(shippingCost)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#161615] pt-2 border-t border-[#EAE8E3]">
                <span>Total a Pagar</span>
                <span className="font-mono tabular-nums">{formatEur(total)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#B45309] hover:bg-[#92400E] rounded-md transition-colors cursor-pointer min-h-[44px]"
              >
                {user
                  ? 'Avançar para Encomenda'
                  : 'Iniciar Sessão para Comprar'}
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                disabled={isSubmitting}
                className="w-full px-5 py-3 text-sm font-semibold text-white bg-[#B45309] hover:bg-[#92400E] disabled:opacity-60 rounded-md transition-colors cursor-pointer min-h-[44px]"
              >
                {isSubmitting
                  ? 'A registar encomenda...'
                  : `Confirmar Encomenda · ${formatEur(total)}`}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
