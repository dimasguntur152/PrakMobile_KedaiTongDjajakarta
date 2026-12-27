export interface MenuCategory {
  id: number;
  name: string;
}

export interface MenuItem {
  id: number;
  category_id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  label: string | null;
  status: string;
  category: MenuCategory;
}

export interface CartItem {
  menu: MenuItem;
  quantity: number;
}

export interface Coffee {
  id: number;
  name: string;
  type: string;
  price: number;
}
