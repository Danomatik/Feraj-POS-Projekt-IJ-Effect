export interface Location {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  address: {
    street: string;
    postalCode: string;
    city: string;
    district: string;
  };
  coordinates: {
    lat: number;
    lng: number;
  };
  phone?: string;
  email?: string;
  rating: number;
  reviewCount: number;
  openingHours: OpeningHours[];
  image: string;
  googleMapsUrl: string;
  treatwellUrl: string;
  description: string;
  features: string[];
  languages: string[];
  payment: string[];
}

export interface OpeningHours {
  day: number; // 0=Sunday, 1=Monday...6=Saturday
  dayName: string;
  open: string | null;
  close: string | null;
}
