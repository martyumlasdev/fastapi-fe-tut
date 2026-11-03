import type {
  AdminUser,
  Notification,
  PaginatedResponse,
  Permission,
  Post,
  Role,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

/**
 * Resolve a media path returned by the API into an absolute URL.
 * Returns null when no path is provided.
 */
export function resolveMediaUrl(path: string | null | undefined): string | null {
  if (!path) {
    return null;
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${API_URL}${path}`;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

/*
 * AuthProvider registers this handler.
 * api.ts does not know anything about Next.js routing.
 */
let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

function getAccessToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("access_token");
}

async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();

    if (typeof data.detail === "string") {
      return data.detail;
    }

    if (Array.isArray(data.detail)) {
      return data.detail
        .map((error: { msg?: string }) => error.msg)
        .filter(Boolean)
        .join(", ");
    }

    return "Something went wrong.";
  } catch {
    return "Something went wrong.";
  }
}

async function fetchWithErrorHandling(
  url: string,
  options?: RequestInit,
  handleUnauthorized = true,
): Promise<Response> {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      const message = await getErrorMessage(response);

      if (response.status === 401 && handleUnauthorized) {
        unauthorizedHandler?.();
      }

      throw new ApiError(message, response.status);
    }

    return response;
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError("Unable to connect to the server. Please try again.", 0);
  }
}

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = getAccessToken();

  const headers = new Headers(options.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const isFormData =
    typeof FormData !== "undefined" && options.body instanceof FormData;

  if (options.body && !isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetchWithErrorHandling(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export async function login(email: string, password: string) {
  const body = new URLSearchParams();

  body.append("username", email);
  body.append("password", password);

  const response = await fetchWithErrorHandling(
    `${API_URL}/auth/login`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body,
    },
    false,
  );

  return response.json();
}

export type RegisterInput = {
  email: string;
  first_name: string;
  last_name: string;
  password: string;
};

export async function register(
  input: RegisterInput,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function forgotPassword(
  email: string,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function resetPassword(
  token: string,
  newPassword: string,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>("/auth/reset-password", {
    method: "POST",
    body: JSON.stringify({ token, new_password: newPassword }),
  });
}

export async function getPosts(
  page = 1,
  size = 10,
): Promise<PaginatedResponse<Post>> {
  return apiFetch<PaginatedResponse<Post>>(
    `/posts/?page=${page}&size=${size}`,
  );
}

export async function getPost(postId: string): Promise<Post> {
  return apiFetch<Post>(`/posts/${postId}`);
}

export async function getMyPosts(
  page = 1,
  size = 10,
): Promise<PaginatedResponse<Post>> {
  return apiFetch<PaginatedResponse<Post>>(
    `/my/posts/?page=${page}&size=${size}`,
  );
}

export async function createPost(
  title: string,
  content: string,
  published: boolean = true,
  image?: File | null,
): Promise<Post> {
  const body = new FormData();
  body.append("title", title);
  body.append("content", content);
  body.append("published", String(published));

  if (image) {
    body.append("image", image);
  }

  return apiFetch<Post>("/my/posts/", {
    method: "POST",
    body,
  });
}

export async function getMyPost(postId: string): Promise<Post> {
  return apiFetch<Post>(`/my/posts/${postId}`);
}

export async function updatePost(
  postId: string,
  title: string,
  content: string,
  published: boolean,
  image?: File | null,
): Promise<Post> {
  const body = new FormData();
  body.append("title", title);
  body.append("content", content);
  body.append("published", String(published));

  if (image) {
    body.append("image", image);
  }

  return apiFetch<Post>(`/my/posts/${postId}`, {
    method: "PUT",
    body,
  });
}

export async function deletePost(postId: string): Promise<void> {
  await apiFetch(`/my/posts/${postId}`, {
    method: "DELETE",
  });
}


export async function getRoles(
  page = 1,
  size = 10,
): Promise<PaginatedResponse<Role>> {
  return apiFetch<PaginatedResponse<Role>>(
    `/admin/roles/?page=${page}&size=${size}`,
  );
}

export async function getPermissions(
  page = 1,
  size = 10,
): Promise<PaginatedResponse<Permission>> {
  return apiFetch<PaginatedResponse<Permission>>(
    `/admin/roles/permissions?page=${page}&size=${size}`,
  );
}

export function getAdminUsers(
  page = 1,
  size = 10,
): Promise<PaginatedResponse<AdminUser>> {
  return apiFetch<PaginatedResponse<AdminUser>>(
    `/admin/roles/users?page=${page}&size=${size}`,
  );
}

export async function assignPermission(
  roleId: number,
  permissionId: number,
): Promise<void> {
  await apiFetch<void>(
    `/admin/roles/${roleId}/permissions/${permissionId}`,
    { method: "POST" },
  );
}

export async function removePermission(
  roleId: number,
  permissionId: number,
): Promise<void> {
  await apiFetch<void>(
    `/admin/roles/${roleId}/permissions/${permissionId}`,
    { method: "DELETE" },
  );
}


export async function assignRoleToUser(
  userId: number,
  roleId: number,
): Promise<void> {
  await apiFetch<void>(
    `/admin/roles/users/${userId}/roles/${roleId}`,
    { method: "POST" },
  );
}

export async function removeRoleFromUser(
  userId: number,
  roleId: number,
): Promise<void> {
  await apiFetch<void>(
    `/admin/roles/users/${userId}/roles/${roleId}`,
    { method: "DELETE" },
  );
}

export async function getNotifications(): Promise<Notification[]> {
  return apiFetch<Notification[]>("/notifications/");
}

export async function markNotificationAsRead(
  notificationId: number,
): Promise<{ message: string }> {
  return apiFetch<{ message: string }>(
    `/notifications/${notificationId}/read`,
    { method: "PATCH" },
  );
}
