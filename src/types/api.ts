export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T | null;
  error_code?: number;
}

export interface ApiValidationData {
  errors?: string[];
}

export interface AuthUser {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  email_verified?: boolean;
}

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: AuthUser;
}

export interface RegisterDto {
  full_name: string;
  email: string;
  password: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface ChangePasswordDto {
  current_password: string;
  new_password: string;
}

export interface AuthMeResponse extends AuthUser {
  email_verified: boolean;
  created_at: string;
}

export interface AuthIdentity {
  provider: string;
  email: string | null;
  phone: string | null;
  verified_at: string | null;
}

export type AccountType = "individual" | "company";

export interface UserProfile {
  id: string;
  full_name: string;
  avatar_url: string | null;
  account_type?: AccountType;
  company_name?: string | null;
  company_logo_url?: string | null;
  created_at: string;
  updated_at: string;
  auth_identities: AuthIdentity[];
}

export interface UpdateUserDto {
  full_name?: string;
  account_type?: "individual" | "company";
  /** Required with `account_type: "company"`; an empty string clears it. */
  company_name?: string;
}

export interface UploadableFile {
  uri: string;
  name: string;
  type: string;
}

export interface Area {
  id: string;
  name: string;
  parent_area_id: string | null;
  /**
   * The area's district name, filled in by `normalizeArea` (areaApi.ts). The API
   * has no `city` field: an area belongs to a district, a district to a division.
   * Dhaka, Gazipur, Bogura and the rest are districts.
   */
  city: string | null;
  city_id?: string | null;
  /** The district the area is in. Sent by the API; filters on /v1/areas and /v1/properties take it. */
  district_id?: string | null;
  /** The division of that district, for the `division_id` filter. */
  division_id?: string | null;
  /** Alternative spellings or transliterations supported by search/matching. */
  aliases?: string[];
  /** The area's name in Bangla, when the API has one. */
  name_bn?: string | null;
  /** A thana or upazila is a whole administrative unit; a neighbourhood is a place inside one. */
  level?: "neighbourhood" | "thana" | "upazila" | null;
  /** Where the area is centred. Not every area has one yet; distance search needs it. */
  center_lat?: number | null;
  center_lng?: number | null;
  /** Number of active listings in this area (returned when `with_listings=true`). */
  listing_count?: number;
  created_at?: string;
  updated_at?: string;
  _count?: { children: number };
}

export interface AreaDetail extends Area {
  boundary?: string | null;
  centroid?: string | null;
  parent: Pick<Area, "id" | "name"> | null;
  children: Pick<Area, "id" | "name">[];
}

export interface AreaListResponse {
  items: Area[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface CreateAreaDto {
  name: string;
  /** Required by the API on create: a new area is matched to map pins by it. */
  center_lat: number;
  center_lng: number;
  parent_area_id?: string | null;
  city?: string;
  boundary?: string;
  centroid?: string;
}

export type UpdateAreaDto = Partial<CreateAreaDto>;

export type PropertyType = "residential" | "commercial" | "land" | "parking";
/** `short_let` is a holiday stay: people see "Holiday stay", the API stores `short_let`. */
export type ListingType = "sale" | "rent" | "short_let";
export type PropertyStatus = "draft" | "pending" | "active" | "sold" | "archived" | "rejected";

export interface UpsertPropertyDto {
  property_id?: string;
  area_id?: string | null;
  title?: string;
  description?: string;
  type?: PropertyType;
  subtype?: string;
  listing_type?: ListingType;
  price?: number;
  price_currency?: string;
  area_size?: number;
  area_unit?: string;
  location_lat?: number;
  location_lng?: number;
  address?: string;
  phone?: string[];
  whatsapp_number?: string;
  amenities?: Record<string, unknown>;
  virtual_tour_url?: string;
  /** After an admin approves: true goes live at once, false waits for the owner to publish. */
  go_live_on_approval?: boolean;
  status?: PropertyStatus;
}

export type CreatePropertyDto = UpsertPropertyDto & { area_id: string };
export type UpdatePropertyDto = Omit<UpsertPropertyDto, "property_id">;

export type ModerationStatusUpdate = PropertyStatus | "changes_requested";

export interface PropertyFeedbackDto {
  tags: string[];
  notes: string;
  requestChanges?: boolean;
}

export interface PropertyFeedbackResult {
  id: string;
  delivered?: "api";
  status: ModerationStatusUpdate;
  tags: string[];
  notes: string;
}

export interface Permission {
  id: string;
  name: string;
  description: string | null;
}

export interface Role {
  id: string;
  name: string;
  description?: string | null;
  created_at: string;
  updated_at: string;
  role_permissions: { permission: Permission }[];
}

export interface UserRole {
  id: string;
  user_id: string;
  role_id: string;
  role: Pick<Role, "id" | "name"> & {
    role_permissions?: { permission: Permission }[];
  };
}

export interface AssignRoleDto {
  userId: string;
  roleId: string;
}

export interface AssignPermissionDto {
  permissionId: string;
}

/** Which portal a notification belongs to: the user app, or the admin panel. */
export type NotificationAudience = "user" | "admin";

export interface Notification {
  id: string;
  user_id: string;
  audience: NotificationAudience;
  type: string;
  title: string;
  message: string;
  /** In-app path to open when tapped, e.g. /property/<id>. */
  link: string | null;
  read: boolean;
  read_at: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

export interface NotificationListResponse {
  items: Notification[];
  total: number;
  page: number;
  limit: number;
  total_pages?: number;
}

export interface UnreadCountResponse {
  count: number;
}

export interface AdminStats {
  totalUsers: number;
  totalProperties: number;
  pendingVerifications: number;
  activeListings: number;
}

export interface AdminUser {
  id: string;
  full_name: string;
  email: string;
  avatar_url: string | null;
  role: string;
  created_at: string;
}
