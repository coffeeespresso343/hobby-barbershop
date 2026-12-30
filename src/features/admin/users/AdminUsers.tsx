import { useEffect, useState } from "react";
import { PanelHeader } from "../AdminUi";
import { PAGE_SIZE, pageInfo, type RoleFilter } from "./helpers";
import { TextField } from "@/components/ui/Field";
import { SelectField } from "@/components/ui/Control";
import { useAdminUsers } from "./queries";
import UserCard from "./UserCard";
import {
  EmptyNotice,
  ErrorNotice,
  LoadingRows,
} from "@/components/ui/AsyncState";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

const ROLE_FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "Everyone" },
  { value: "customer", label: "Customers" },
  { value: "admin", label: "Admins" },
];

function useDebounced(value: string, ms: number): string {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), ms);
    return () => window.clearTimeout(timer);
  }, [value, ms]);

  return debounced;
}

const AdminUsers = () => {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<RoleFilter>("all");
  const [page, setPage] = useState(0);
  const search = useDebounced(query.trim(), 300);

  const { data, isPlaceholderData, isPending, isError, refetch } =
    useAdminUsers({ search, role, page });
  const users = data?.users ?? [];
  const total = data?.total ?? 0;
  const info = pageInfo(page, total, users.length);

  return (
    <div className="space-y-8">
      <PanelHeader
        title="Users"
        intro="Everyone with an account, newest first."
      />
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-60 flex-1">
          <TextField
            label="Search"
            type="search"
            autoComplete="off"
            placeholder="Search user by name, email or phone..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(0);
            }}
          />
        </div>
        <div className="w-44">
          <SelectField
            label="Show"
            value={role}
            onChange={(e) => {
              setRole(e.target.value as RoleFilter);
              setPage(0);
            }}
          >
            {ROLE_FILTERS.map((f) => (
              <option key={f.value} value={f.value}>
                {f.label}
              </option>
            ))}
          </SelectField>
        </div>
      </div>

      <section
        aria-label="Users"
        className={cn(isPlaceholderData && "opacity-60 transition-opacity")}
      >
        <p className="text-muted">
          {data
            ? total === 0
              ? "No accounts to show."
              : `Showing ${info.first} to ${info.last} of ${total} ${total === 1 ? "account" : "accounts"}`
            : ""}
        </p>

        <div className="mt-4">
          {isPending ? <LoadingRows rows={4} /> : null}
          {isError ? (
            <ErrorNotice what="users" onRetry={() => void refetch()} />
          ) : null}
          {data && users.length === 0 ? (
            <EmptyNotice>
              {query !== "" || role !== "all"
                ? "No one matches. Try a shorter search or another filter."
                : "No one has made an account yet."}
            </EmptyNotice>
          ) : null}
          <ul className="space-y-3">
            {users.map((user) => (
              <li key={user.id}>
                <UserCard user={user} />
              </li>
            ))}
          </ul>
        </div>

        {info.pages > 1 ? (
          <nav
            aria-label="Pages of users"
            className="mt-6 flex flex-wrap items-center justify-between gap-4"
          >
            <Button
              variant="secondary"
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={page === 0}
            >
              Previous
            </Button>
            <p className="label-mono text-muted">
              Page {page + 1} of {info.pages}
            </p>
            <Button
              variant="secondary"
              onClick={() => setPage((p) => p + 1)}
              disabled={(page + 1) * PAGE_SIZE >= total}
            >
              Next
            </Button>
          </nav>
        ) : null}
      </section>
    </div>
  );
};

export default AdminUsers;
