export type User = {
  id: number;
  email: string;
  is_active: boolean;
};

export type Post = {
  id: number;
  title: string;
  content: string;
  published: boolean;
  user: User;
  cover_image_url: string | null;
};

export type Permission = {
  id: number;
  name: string;
  description: string | null;
};

export type Role = {
  id: number;
  name: string;
  description: string | null;
  permissions: Permission[];
};

export type AdminUser = {
  id: number;
  email: string;
  roles: {
    id: number;
    name: string;
  }[];
};

export type Notification = {
  id: number;
  title: string;
  message: string;
  is_read: boolean;
  created_at: string | null;
};

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages: number;
}

type PaginationData = {
  page: number;
  pages: number;
  total: number;
  size: number;
};

export type PaginationProps = PaginationData &
  (
    | {
        onPageChange: (page: number) => void;
        hrefBase?: never;
        queryParam?: never;
      }
    | {
        hrefBase: string;
        queryParam?: string;
        onPageChange?: never;
      }
  ) & {
    variant?: "default" | "dark";
  };
