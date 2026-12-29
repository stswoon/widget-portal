export interface OrderDto {
  id: string;
  productId: string;
  name: string;
  price: number;
  launcher: string;
  region: string;
  edition: string;
  email: string;
  key: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  launcher: string;
  region: string;
  edition: string;
  img: string;
  type: string;
}
