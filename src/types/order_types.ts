import type { Product } from "@/types/product_types";

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface OrderHeader {
  id: number;
  orderNumber: string;
  orderDateTime: string;
  subtotal: number;
  grandTotal: number;
  createdByUsername: string | null;
  items: OrderItem[];
}
