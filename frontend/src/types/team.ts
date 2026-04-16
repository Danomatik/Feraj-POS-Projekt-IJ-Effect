export interface TeamMember {
  id: string;
  name: string;
  role: string;
  image?: string;
  locationId: string;
  rating: number;
  reviewCount: number;
  isTopBarber?: boolean;
  specialties?: string[];
}
