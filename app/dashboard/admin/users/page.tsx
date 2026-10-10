"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ApiError,
  getAdminUsers,
  getRoles,
  assignRoleToUser,
  removeRoleFromUser,
} from "@/lib/api";
import type { AdminUser, Role } from "@/lib/types";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingRoleId, setSavingRoleId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const [loadedUsers, loadedRoles] = await Promise.all([
        getAdminUsers(),
        getRoles(),
      ]);

      setUsers(loadedUsers);
      setRoles(loadedRoles);

      setSelectedUserId((currentId) => {
        if (
          currentId !== null &&
          loadedUsers.some((user) => user.id === currentId)
        ) {
          return currentId;
        }
        return loadedUsers[0]?.id ?? null;
      });
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load users and roles.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const selectedUser = users.find((user) => user.id === selectedUserId);

  async function toggleRole(role: Role) {
    if (!selectedUser) return;

    const alreadyAssigned = selectedUser.roles.some(
      (userRole) => userRole.id === role.id,
    );

    setSavingRoleId(role.id);
    setError("");
    setSuccess("");

    try {
      if (alreadyAssigned) {
        await removeRoleFromUser(selectedUser.id, role.id);
      } else {
        await assignRoleToUser(selectedUser.id, role.id);
      }

      setSuccess(
        `${role.name} ${alreadyAssigned ? "removed from" : "assigned to"} ${selectedUser.email}.`,
      );

      await loadData();
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to update the user's roles.",
      );
    } finally {
      setSavingRoleId(null);
    }
  }

  if (loading) {
    return <p className="text-gray-600">Loading users and roles...</p>;
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          User Role Management
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Assign roles to users to control their permissions.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}

      {success && (
        <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {success}
        </p>
      )}

      {users.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white p-6 text-gray-600">
          No users found.
        </p>
      ) : (
        <div className="grid gap-6 md:grid-cols-[260px_1fr]">
          <section className="rounded-xl border border-gray-200 bg-white p-4">
            <h2 className="mb-3 font-semibold text-gray-900">Users</h2>

            <div className="space-y-2">
              {users.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => {
                    setSelectedUserId(user.id);
                    setError("");
                    setSuccess("");
                  }}
                  className={`w-full rounded-lg px-3 py-3 text-left text-sm ${
                    selectedUserId === user.id
                      ? "bg-blue-50 text-blue-800 ring-1 ring-blue-200"
                      : "text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  <span className="block font-medium">{user.email}</span>
                  <span className="mt-1 block text-xs text-gray-500">
                    {user.roles.length} assigned role(s)
                  </span>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-gray-200 bg-white p-5">
            {selectedUser ? (
              <>
                <h2 className="font-semibold text-gray-900">
                  Roles for {selectedUser.email}
                </h2>
                <p className="mt-1 text-sm text-gray-600">
                  Select a role to assign or remove it.
                </p>

                <div className="mt-5 divide-y divide-gray-100">
                  {roles.map((role) => {
                    const assigned = selectedUser.roles.some(
                      (userRole) => userRole.id === role.id,
                    );

                    return (
                      <label
                        key={role.id}
                        className="flex cursor-pointer items-center justify-between gap-4 py-4"
                      >
                        <span>
                          <span className="block font-medium text-gray-900">
                            {role.name}
                          </span>
                          {role.description && (
                            <span className="mt-1 block text-sm text-gray-500">
                              {role.description}
                            </span>
                          )}
                        </span>

                        <input
                          type="checkbox"
                          checked={assigned}
                          disabled={savingRoleId !== null}
                          onChange={() => void toggleRole(role)}
                          className="h-4 w-4 rounded border-gray-300"
                          aria-label={`${assigned ? "Remove" : "Assign"} ${role.name} role`}
                        />
                      </label>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="text-gray-600">
                Select a user to manage their roles.
              </p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
