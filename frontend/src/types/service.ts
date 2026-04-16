export interface ServiceCategory {
  id: string;
  name: string;
  locationId: string;
  services: Service[];
}

export interface Service {
  id: string;
  name: string;
  description?: string;
  durationMinutes: number;
  price: number; // in cents
  originalPrice?: number; // for discounted items, in cents
  locationIds: string[];
  categoryId: string;
  gender?: "herren" | "damen" | "unisex";
  isPopular?: boolean;
}
