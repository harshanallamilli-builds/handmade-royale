export interface Creator {
  id: string;
  name: string;
  bio: string;
  profileImage: string;
  contact?: string;
  email?: string;
  customization?: boolean;
  customizationDetails?: string;
  featured?: boolean;
  createdAt?: number;
  updatedAt?: number;
  products?: Record<string, Product>;
}

export interface Product {
  id: string;
  creatorId: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  category?: string;
  videoUrl?: string;
  acceptCustom?: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface UserDoc {
  uid: string;
  email?: string;
  displayName?: string;
  isCreator?: boolean;
  creatorId?: string;
  createdAt?: number;
}
