export type PaymentStatus =
  | "menunggu_konfirmasi"
  | "lunas"
  | "dibatalkan";

export type OrderStatus =
  | "menunggu_konfirmasi"
  | "diproses"
  | "siap_diambil"
  | "selesai"
  | "dibatalkan";

export interface OrderItem {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

export interface OrderRecord {
  id: string;
  order_number: string;
  user_id: string;
  customer_name: string;
  customer_email: string;
  items: OrderItem[];
  total_amount: number;
  payment_proof_url: string | null;
  payment_proof_name: string | null;
  payment_status: PaymentStatus;
  order_status: OrderStatus;
  rejection_reason?: string | null;
  created_at: string;
  updated_at: string;
}
