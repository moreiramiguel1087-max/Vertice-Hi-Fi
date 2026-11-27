import { Search, Plus, Check } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { Product, ProductCategory } from '../types';
import { ResilientImage } from './ResilientImage';

export type SortOption = 'featured' | 'price-asc' | 'price-desc';

interface CatalogSectionProps {
  products: Product[];
  selectedCategory: ProductCategory;
  onSelectCategory: (cat: ProductCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  recentlyAddedId: string | null;
}

export function formatEur(value: number): string {
  return new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function CatalogSection({
  products,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  onSelectProduct,
  onQuickAdd,
  recentlyAddedId,
}: CatalogSectionProps) {
  return (
    <section id="catalogo" className="py-16 lg:py-20 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#66645E] mb-2">
              Coleção Selecionada
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#161615]"
              style={{ textWrap: 'balance' }}
            >
              Equipamentos Hi-Fi e de Estúdio
            </h2>
          </div>

          <p className="text-sm text-[#52504B] max-w-md">
            Cada componente é testado, medido e embalado na nossa oficina antes
            de seguir para a sua sala de audição.
          </p>
        </div>

        {/* Filter, Search & Sort Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#DEDCD6]">
          {/* Category Segmented Controls */}
          <div
            role="tablist"
            aria-label="Filtrar por categoria"
            className="flex flex-wrap items-center gap-1.5"
          >
            {CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onSelectCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                    isActive
                      ? 'bg-[#161615] text-white'
                      : 'bg-[#EAE8E3] text-[#52504B] hover:text-[#161615] hover:bg-[#DFDDD6]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#66645E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Pesquisar modelo ou marca..."
                aria-label="Pesquisar equipamentos"
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-white border border-[#DEDCD6] rounded-md text-[#161615] placeholder:text-[#78756E] focus:border-[#161615] transition-colors min-h-[40px]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Ordenar produtos"
              className="px-3 py-2 text-xs font-medium bg-white border border-[#DEDCD6] rounded-md text-[#161615] cursor-pointer min-h-[40px]"
            >
              <option value="featured">Ordenar: Curadoria</option>
              <option value="price-asc">Preço: Menor para Maior</option>
              <option value="price-desc">Preço: Maior para Menor</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {products.length === 0 ? (
          <div className="py-16 text-center border border-[#DEDCD6] bg-white rounded-md mt-8 px-6">
            <p className="text-base font-semibold text-[#161615] mb-2">
              Nenhum equipamento encontrado para &ldquo;{searchQuery}&rdquo;
            </p>
            <p className="text-sm text-[#66645E] mb-6">
              Experimente limpar a pesquisa ou selecionar outra categoria de áudio.
            </p>
            <button
              type="button"
              onClick={() => {
                onSelectCategory('Todos');
                onSearchChange('');
              }}
              className="px-4 py-2 text-xs font-semibold text-white bg-[#161615] hover:bg-[#B45309] rounded-md transition-colors cursor-pointer min-h-[40px]"
            >
              Repor Filtros
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
            {products.map((product) => {
              const isJustAdded = recentlyAddedId === product.id;

              return (
                <article
                  key={product.id}
                  className="group bg-white border border-[#DEDCD6] rounded-md overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                >
                  {/* Image Container (4:3 uniform across all cards) */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="block w-full aspect-[4/3] bg-[#EAE8E3] overflow-hidden text-left cursor-pointer"
                    aria-label={`Ver ficha técnica de ${product.name}`}
                  >
                    <ResilientImage
                      src={product.image}
                      alt={product.imageAlt}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      fallbackTitle={product.name}
                    />
                  </button>

                  {/* Card Body */}
                  <div className="p-6 flex flex-col flex-1 justify-between">
                    <div>
                      {/* Clean unboxed metadata (Zero-Pill Discipline) */}
                      <div className="flex items-center gap-2 text-[12px] uppercase tracking-[0.04em] text-[#66645E] mb-2">
                        <span className="truncate">{product.brand}</span>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap shrink-0">
                          {product.availability}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-semibold text-[#161615] leading-snug mb-2">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="text-left hover:text-[#B45309] transition-colors cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>

                      <p className="font-mono text-xs text-[#66645E] mb-3 truncate">
                        {product.shortSpec}
                      </p>

                      <p className="text-sm text-[#52504B] leading-relaxed line-clamp-2 mb-6">
                        {product.summary}
                      </p>
                    </div>

                    {/* Price & Action Baseline */}
                    <div className="pt-4 border-t border-[#EAE8E3] flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[15px] font-semibold text-[#161615] tabular-nums">
                          {formatEur(product.priceEur)}
                        </span>
                        <span className="block text-[11px] text-[#78756E]">
                          IVA incluído
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="px-3 py-2 text-xs font-medium text-[#161615] border border-[#DEDCD6] hover:border-[#161615] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
                        >
                          Detalhes
                        </button>

                        <button
                          type="button"
                          onClick={() => onQuickAdd(product)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                            isJustAdded
                              ? 'bg-[#161615] text-white'
                              : 'bg-[#B45309] hover:bg-[#92400E] text-white'
                          }`}
                        >
                          {isJustAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                              <span>Adicionado</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
                              <span>Adicionar</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
