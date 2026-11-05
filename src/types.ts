
export interface Product {
  id: string;
  name: string;
  price: number;
  category: string;
  image?: string;
  images?: string[];
  emoji?: string;
  color: string;
  description: string;
}
