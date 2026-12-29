import type { MenuItem } from "../types/coffee";

// Memeriksa apakah data menu tersedia menggunakan Promise (resolve & reject)
export function validateMenuData(data: MenuItem[]): Promise<MenuItem[]> {
  return new Promise((resolve, reject) => {
    if (Array.isArray(data) && data.length > 0) {
      resolve(data);
    } else {
      reject(new Error("Data menu tidak ditemukan."));
    }
  });
}
