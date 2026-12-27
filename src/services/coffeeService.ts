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

export async function getAllMenusForAdmin(): Promise<MenuItem[]> {
  try {
    const { data, error } = await supabase
      .from("menus")
      .select("id, category_id, name, description, price, image, label, status, category:categories(id, name)")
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

export async function toggleMenuStatus(
  id: number,
  currentStatus: string,
): Promise<string> {
  const nextStatus = currentStatus === "active" ? "inactive" : "active";
  const { error } = await supabase
    .from("menus")
    .update({ status: nextStatus, updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) {
    throw new Error(error.message);
  }
  return nextStatus;
}

export async function saveMenuAdmin(input: {
  id?: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  status: string;
}): Promise<void> {
  if (input.id) {
    const { error } = await supabase
      .from("menus")
      .update({
        category_id: input.category_id,
        name: input.name,
        description: input.description,
        price: input.price,
        image: input.image,
        status: input.status,
        updated_at: new Date().toISOString(),
      })
      .eq("id", input.id);

    if (error) throw new Error(error.message);
    return;
  }

  const { data: maxRow } = await supabase
    .from("menus")
    .select("id")
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextId = (maxRow?.id ? Number(maxRow.id) : 33) + 1;

  const { error } = await supabase.from("menus").insert({
    id: nextId,
    category_id: input.category_id,
    name: input.name,
    description: input.description,
    price: input.price,
    image: input.image,
    status: input.status,
  });

  if (error) throw new Error(error.message);
}

export async function deleteMenuAdmin(id: number): Promise<void> {
  const { error } = await supabase.from("menus").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export function formatRupiah(amount: number): string {
  const formatted = Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `Rp ${formatted}`;
}
