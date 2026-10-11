"use client";

import { useCallback, useEffect, useState } from "react";

import Pagination from "@/components/ui/Pagination";
import {
  assignRoleToUser,
  getAdminUsers,
  getRoles,
  removeRoleFromUser,
} from "@/lib/api";

type Role = {
  id: number;
  name: string;
  description?: string | null;
};

type AdminUser = {
  id: number;
  email: string;
  roles: Role[];
};

const PAGE_SIZE = 10;

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);

  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [rolesPage, setRolesPage] = useState(1);
  const [rolesPages, setRolesPages] = useState(1);
  const [totalRoles, setTotalRoles] = useState(0);

  const [loading, setLoading] = useState(true);
  const [updatingRoleId, setUpdatingRoleId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const [usersResponse, rolesResponse] = await Promise.all([
        getAdminUsers(currentPage, PAGE_SIZE),
        getRoles(rolesPage, PAGE_SIZE),
      ]);

      setUsers(usersResponse.items);
      setRoles(rolesResponse.items);
      setRolesPages(rolesResponse.pages);
      setTotalRoles(rolesResponse.total);
      setTotalPages(usersResponse.pages);
      setTotalUsers(usersResponse.total);

      setSelectedUserId((previousId) => {
        const selectedUserExists = usersResponse.items.some(
          (user) => user.id === previousId,
        );

        if (selectedUserExists) {
          return previousId;
        }

        return usersResponse.items[0]?.id ?? null;
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load users and roles.",
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, rolesPage]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const selectedUser = users.find((user) => user.id === selectedUserId);

  async function toggleRole(role: Role) {
    if (!selectedUser || updatingRoleId !== null) {
      return;
    }

    const hasRole = selectedUser.roles.some(
      (userRole) => userRole.id === role.id,
    );

    setUpdatingRoleId(role.id);
    setError(null);

    try {
      if (hasRole) {
        await removeRoleFromUser(selectedUser.id, role.id);
      } else {
        await assignRoleToUser(selectedUser.id, role.id);
      }

      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update the user's role.",
      );
    } finally {
      setUpdatingRoleId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">
          User Role Management
        </h1>

        <p className="mt-1 text-sm text-gray-600">
          Select a user to view, assign, or remove their roles.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Users */}
        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Users</h2>

            <p className="mt-1 text-sm text-gray-600">
              {totalUsers} users in total
            </p>
          </div>

          {loading ? (
            <p className="p-5 text-sm text-gray-600">Loading users...</p>
          ) : users.length === 0 ? (
            <p className="p-5 text-sm text-gray-600">No users found.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {users.map((user) => {
                const isSelected = user.id === selectedUserId;

                return (
                  <button
                    key={user.id}
                    type="button"
                    onClick={() => setSelectedUserId(user.id)}
                    aria-pressed={isSelected}
                    className={`w-full px-5 py-4 text-left transition-colors ${
                      isSelected ? "bg-blue-50" : "hover:bg-gray-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-gray-900">
                          {user.email}
                        </p>

                        <p className="mt-1 text-sm text-gray-600">
                          {user.roles.length === 0
                            ? "No roles assigned"
                            : user.roles.map((role) => role.name).join(", ")}
                        </p>
                      </div>

                      <span className="shrink-0 text-xs text-gray-500">
                        ID: {user.id}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          <div className="border-t border-gray-200 px-5">
            <Pagination
              page={currentPage}
              pages={totalPages}
              total={totalUsers}
              size={PAGE_SIZE}
              onPageChange={setCurrentPage}
            />
          </div>
        </section>

        {/* Roles */}
        <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-5 py-4">
            <h2 className="font-semibold text-gray-900">Assign Roles</h2>

            <p className="mt-1 text-sm text-gray-600">
              {selectedUser
                ? `Manage roles for ${selectedUser.email}`
                : "Select a user to manage their roles."}
            </p>
          </div>

          {loading ? (
            <p className="p-5 text-sm text-gray-600">Loading roles...</p>
          ) : !selectedUser ? (
            <p className="p-5 text-sm text-gray-600">
              Select a user from the list to manage their roles.
            </p>
          ) : roles.length === 0 ? (
            <p className="p-5 text-sm text-gray-600">No roles available.</p>
          ) : (
            <div className="divide-y divide-gray-100">
              {roles.map((role) => {
                const hasRole = selectedUser.roles.some(
                  (userRole) => userRole.id === role.id,
                );

                const isUpdating = updatingRoleId === role.id;

                return (
                  <div
                    key={role.id}
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-gray-900">{role.name}</p>

                      {role.description && (
                        <p className="mt-1 text-sm text-gray-600">
                          {role.description}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={updatingRoleId !== null}
                      onClick={() => void toggleRole(role)}
                      className={`shrink-0 rounded-md border px-3 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
                        hasRole
                          ? "border-red-200 text-red-700 hover:bg-red-50"
                          : "border-blue-200 text-blue-700 hover:bg-blue-50"
                      }`}
                    >
                      {isUpdating ? "Saving..." : hasRole ? "Remove" : "Assign"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          {selectedUser && roles.length > 0 && (
            <div className="border-t border-gray-200 px-5">
              <Pagination
                page={rolesPage}
                pages={rolesPages}
                total={totalRoles}
                size={PAGE_SIZE}
                onPageChange={setRolesPage}
              />
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
