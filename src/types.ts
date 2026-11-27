export type ProductCategory =
  | 'Todos'
  | 'Gira-discos'
  | 'Amplificadores'
  | 'Colunas'
  | 'Auscultadores'
  | 'Estúdio & DAC'
  | 'Sistemas';

export type AvailabilityStatus = 'Em Stock' | 'Últimas Unidades' | 'Sob Encomenda';

export interface TechnicalSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  brand: string;
  name: string;
  category: Exclude<ProductCategory, 'Todos'>;
  priceEur: number;
  availability: AvailabilityStatus;
  availabilityDetail: string;
  image: string;
  imageAlt: string;
  shortSpec: string;
  summary: string;
  description: string;
  variants: string[];
  specs: TechnicalSpec[];
  recommendedPairing: string;
}

export interface CartItem {
  product: Product;
  variant: string;
  quantity: number;
}

export interface OrderConfirmation {
  orderNumber: string;
  customerName: string;
  paymentMethod: string;
  totalEur: number;
  shippingAddress: string;
  estimatedDelivery: string;
  items: CartItem[];
}

export interface ListeningBooking {
  reference: string;
  name: string;
  email: string;
  systemFocus: string;
  roomArea: string;
  dateSlot: string;
}

export interface PersistedOrder {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  postalCode: string;
  paymentMethod: string;
  itemLines: string[];
  totalEur: number;
  status: 'Em Preparação' | 'Enviada' | 'Entregue';
  createdAtMs: number;
}
