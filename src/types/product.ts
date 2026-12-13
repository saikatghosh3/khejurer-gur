export type Product = {
  id: number;
  name: string;
  price: number;
  oldPrice?: number;
  description: string;
  image: string;
  unit: string;
  stock?: number;
  active?: boolean;
  badge?: string;
};
