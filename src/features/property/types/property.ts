import type { Area, ListingType, PropertyStatus, PropertyType } from "@/types/api";

export interface Verification {
  id: string;
  status: "pending" | "verified" | "rejected";
  notes: string | null;
  verified_at: string | null;
}

export interface PropertyMedia {
  id: string;
  property_id: string;
  media_type: "image" | "video";
  url: string;
  public_id: string;
  thumbnail_url: string | null;
  display_order: number;
}

export interface Property {
  id: string;
  user_id: string;
  area_id: string;
  title: string;
  description: string | null;
  type: PropertyType;
  subtype: string | null;
  listing_type: ListingType;
  price: number;
  price_currency: string;
  area_size: number | null;
  area_unit: string | null;
  location_lat: number | null;
  location_lng: number | null;
  address: string | null;
  /** Numbers the owner put on the listing, first one first. */
  phone?: string[];
  /** WhatsApp number, when the owner gave one. */
  whatsapp_number?: string | null;
  amenities: Record<string, unknown> | null;
  status: PropertyStatus;
  /** Owner's choice for when an admin approves: true goes live at once, false waits for Publish. */
  go_live_on_approval?: boolean;
  /** Approved and waiting for its owner to press Publish (status is draft). */
  ready_to_publish?: boolean;
  is_verified: boolean;
  virtual_tour_url: string | null;
  view_count: number;
  published_at: string | null;
  created_at: string;
  updated_at: string;
  distance?: number;
  area?: Area | null;
  user?: {
    id: string;
    full_name: string;
    avatar_url: string | null;
    /** `individual` unless the owner lists for a company. */
    account_type?: "individual" | "company";
    company_name?: string | null;
    company_logo_url?: string | null;
    auth_identities?: { email: string | null; phone: string | null }[];
  } | null;
  media?: PropertyMedia[];
  verification?: Verification | null;
  _count?: { media: number };
  bedrooms?: number;
  bathrooms?: number;
  sqft?: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  total_pages?: number;
}

export interface PropertyFilters {
  city?: string;
  /** Every listing in one district (what the site calls a city). */
  district_id?: string;
  area_id?: string;
  type?: PropertyType;
  /** Matched whole, ignoring case. */
  subtype?: string;
  listing_type?: ListingType;
  status?: PropertyStatus;
  min_price?: number;
  max_price?: number;
  min_area?: number;
  max_area?: number;
  bedrooms?: number;
  bathrooms?: number;
  search?: string;
  is_verified?: boolean;
  sort_by?: "price_asc" | "price_desc" | "created_at_asc" | "created_at_desc" | "view_count_desc";
  lat?: number;
  lng?: number;
  /** Kilometres, 1 to 50. Needs lat and lng. */
  radius?: number;
  min_bedrooms?: number;
  max_bedrooms?: number;
  page?: number;
  limit?: number;
}
