
export interface Product {
  id: string; // Shopify uses GIDs, which are strings
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  sizes: string[];
}

export interface CartItem {
  product: Product;
  quantity: number;
  size: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text?: string;
  products?: Product[];
}

export interface AIAction {
    action: 'MESSAGE' | 'RECOMMEND' | 'ADD_TO_CART' | 'REMOVE_FROM_CART' | 'UPDATE_CART' | 'VIEW_CART' | 'CHECKOUT' | 'ERROR';
    params: any;
    reply: string;
}