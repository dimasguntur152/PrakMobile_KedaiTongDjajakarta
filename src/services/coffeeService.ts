import { DEFAULT_MENUS } from "../data/defaultMenus";
import { supabase } from "../lib/supabase";
import type { MenuItem } from "../types/coffee";

export async function getMenus(): Promise<MenuItem[]> {
  try {
    const { data, error } = await supabase
      .from("menus")
      .select("id, category_id, name, description, price, image, label, status, category:categories(id, name)")
      .eq("status", "active")
      .order("id", { ascending: true });

    if (error || !data || data.length === 0) {
      return DEFAULT_MENUS;
    }

    return data.map((row: any) => ({
      id: Number(row.id),
      category_id: Number(row.category_id),
      name: String(row.name),
      description: String(row.description ?? ""),
      price: Number(row.price),
      image: String(row.image),
      label: row.label ?? null,
      status: String(row.status ?? "active"),
      category: Array.isArray(row.category)
        ? row.category[0] ?? { id: Number(row.category_id), name: "Lain-lain" }
        : row.category ?? { id: Number(row.category_id), name: "Lain-lain" },
    }));
  } catch {
    return DEFAULT_MENUS;
  }
}

export function formatRupiah(amount: number): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Rp ${formatted}`;
}
