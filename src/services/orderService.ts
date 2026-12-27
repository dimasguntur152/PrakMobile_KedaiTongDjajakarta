import { supabase } from "../lib/supabase";
import type { OrderItem, OrderRecord, OrderStatus, PaymentStatus } from "../types/order";

export async function uploadPaymentProof(
  userId: string,
  fileUri: string,
  fileName: string,
  mimeType?: string,
): Promise<string> {
  try {
    const ext = fileName.split(".").pop() || "jpg";
    const filePath = `${userId}/${Date.now()}.${ext}`;

    const response = await fetch(fileUri);
    const arrayBuffer = await response.arrayBuffer();

    const { error: uploadError } = await supabase.storage
      .from("payment-proofs")
      .upload(filePath, arrayBuffer, {
        contentType: mimeType || "image/jpeg",
        upsert: true,
      });

    if (uploadError) {
      throw uploadError;
    }

    const { data } = supabase.storage
      .from("payment-proofs")
      .getPublicUrl(filePath);

    return data.publicUrl;
  } catch {
    return fileUri;
  }
}

export async function createOrder(params: {
  userId: string;
  customerName: string;
  customerEmail: string;
  items: OrderItem[];
  totalAmount: number;
  paymentProofUrl: string;
  paymentProofName: string;
}): Promise<OrderRecord> {
  const { data, error } = await supabase
    .from("orders")
    .insert({
      user_id: params.userId,
      customer_name: params.customerName,
      customer_email: params.customerEmail,
      items: params.items,
      total_amount: params.totalAmount,
      payment_proof_url: params.paymentProofUrl,
      payment_proof_name: params.paymentProofName,
      payment_status: "menunggu_konfirmasi",
      order_status: "menunggu_konfirmasi",
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message || "Gagal menyimpan pesanan ke database.");
  }

  return data as OrderRecord;
}

export async function getOrderById(orderId: string): Promise<OrderRecord | null> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("id", orderId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  return data as OrderRecord | null;
}

export async function getMyOrders(userId: string): Promise<OrderRecord[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as OrderRecord[];
}

export async function getAllOrders(): Promise<OrderRecord[]> {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  return (data ?? []) as OrderRecord[];
}

export async function updateOrderStatuses(
  orderId: string,
  updates: {
    payment_status?: PaymentStatus;
    order_status?: OrderStatus;
    rejection_reason?: string | null;
  },
): Promise<OrderRecord> {
  const { data, error } = await supabase
    .from("orders")
    .update({
      ...updates,
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId)
    .select("*")
    .single();

  if (error) {
    if (
      "rejection_reason" in updates &&
      (error.code === "PGRST204" ||
        error.message.toLowerCase().includes("rejection_reason"))
    ) {
      const fallbackUpdates = { ...updates };
      delete fallbackUpdates.rejection_reason;

      const { data: retryData, error: retryError } = await supabase
        .from("orders")
        .update({
          ...fallbackUpdates,
          updated_at: new Date().toISOString(),
        })
        .eq("id", orderId)
        .select("*")
        .single();

      if (retryError || !retryData) {
        throw new Error(
          retryError?.message || "Gagal memperbarui status pesanan.",
        );
      }

      return retryData as OrderRecord;
    }

    throw new Error(error.message || "Gagal memperbarui status pesanan.");
  }

  if (!data) {
    throw new Error("Gagal memperbarui status pesanan.");
  }

  return data as OrderRecord;
}
