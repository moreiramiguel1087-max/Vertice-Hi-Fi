import { useEffect, useState } from 'react';
import { X, CheckCircle2, Clock, AlertCircle, Minus, Plus } from 'lucide-react';
import { Product } from '../types';
import { formatEur } from './CatalogSection';
import { ResilientImage } from './ResilientImage';
import { useAuth } from '../context/AuthContext';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const { user } = useAuth();
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] ?? '');
      setQuantity(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const renderAvailabilityIcon = () => {
    if (product.availability === 'Em Stock') {
      return <CheckCircle2 className="w-4 h-4 text-[#15803D]" strokeWidth={1.75} aria-hidden="true" />;
    }
    if (product.availability === 'Últimas Unidades') {
      return <AlertCircle className="w-4 h-4 text-[#B45309]" strokeWidth={1.75} aria-hidden="true" />;
    }
    return <Clock className="w-4 h-4 text-[#52504B]" strokeWidth={1.75} aria-hidden="true" />;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white border border-[#DEDCD6] rounded-md shadow-xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-[#DEDCD6] shrink-0">
          <div className="flex items-center gap-2 text-xs text-[#66645E] uppercase tracking-[0.04em]">
            <span>{product.brand}</span>
            <span aria-hidden="true">·</span>
            <span>{product.category}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar ficha técnica"
            className="p-2 text-[#52504B] hover:text-[#161615] rounded-md hover:bg-[#EAE8E3] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Scrollable Contiguous Purchase Module */}
        <div className="overflow-y-auto p-6 lg:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Gallery & Technical Specs */}
            <div className="lg:col-span-6 space-y-6">
              <div className="aspect-[4/3] rounded-md overflow-hidden bg-[#EAE8E3] border border-[#DEDCD6]">
                <ResilientImage
                  src={product.image}
                  alt={product.imageAlt}
                  className="w-full h-full object-cover"
                  fallbackTitle={product.name}
                />
              </div>

              {/* Technical Datasheet Table */}
              <div className="bg-white border border-[#DEDCD6] rounded-md p-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#66645E] mb-3">
                  Especificações Técnicas
                </h3>
                <dl className="divide-y divide-[#EAE8E3]">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                    >
                      <dt className="text-[#52504B]">{spec.label}</dt>
                      <dd className="font-mono text-xs text-[#161615] text-right tabular-nums">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>

            {/* Right Contiguous Purchase Module */}
            <div className="lg:col-span-6 flex flex-col">
              <h2
                id="pdp-title"
                className="font-display text-2xl sm:text-3xl font-semibold text-[#161615] tracking-tight mb-2"
                style={{ textWrap: 'balance' }}
              >
                {product.name}
              </h2>

              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-2xl font-semibold text-[#161615] tabular-nums">
                  {formatEur(product.priceEur)}
                </span>
                <span className="text-xs text-[#66645E]">
                  IVA incluído · Garantia 5 anos
                </span>
              </div>

              {/* Availability Status (Icon + Explicit Text Label) */}
              <div className="flex items-center gap-2 text-sm text-[#161615] pb-5 mb-5 border-b border-[#DEDCD6]">
                {renderAvailabilityIcon()}
                <span className="font-medium">{product.availability}</span>
                <span className="text-[#66645E]" aria-hidden="true">·</span>
                <span className="text-[#52504B] text-xs">
                  {product.availabilityDetail}
                </span>
              </div>

              <p className="text-sm text-[#52504B] leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Variant Selector */}
              <div className="mb-6">
                <label className="block text-xs font-semibold uppercase tracking-[0.06em] text-[#66645E] mb-2.5">
                  Acabamento / Versão
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const isSelected = selectedVariant === variant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer min-h-[40px] ${
                          isSelected
                            ? 'bg-[#161615] text-white border-[#161615]'
                            : 'bg-white text-[#161615] border-[#DEDCD6] hover:border-[#161615]'
                        }`}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Recommended System Pairing */}
              <div className="bg-white border border-[#DEDCD6] rounded-md p-4 mb-6">
                <p className="text-xs font-semibold uppercase tracking-[0.06em] text-[#66645E] mb-1">
                  Combinação Recomendada
                </p>
                <p className="text-sm text-[#161615] font-medium">
                  {product.recommendedPairing}
                </p>
              </div>

              {/* Quantity & Primary Purchase CTA */}
              <div className="flex items-center gap-3 pt-2">
                <div className="inline-flex items-center bg-white border border-[#DEDCD6] rounded-md">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Diminuir quantidade"
                    className="p-3 text-[#161615] hover:bg-[#EAE8E3] rounded-l-md transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-4 text-sm font-mono tabular-nums text-[#161615]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => q + 1)}
                    aria-label="Aumentar quantidade"
                    className="p-3 text-[#161615] hover:bg-[#EAE8E3] rounded-r-md transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onAddToCart(product, selectedVariant, quantity);
                    onClose();
                  }}
                  className="flex-1 px-6 py-3 text-sm font-semibold text-white bg-[#B45309] hover:bg-[#92400E] rounded-md transition-colors cursor-pointer min-h-[44px]"
                >
                  Adicionar ao Carrinho · {formatEur(product.priceEur * quantity)}
                </button>
              </div>
              {!user && (
                <p className="text-xs text-[#66645E] mt-2.5">
                  Nota: É necessário iniciar sessão para finalizar a compra.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
