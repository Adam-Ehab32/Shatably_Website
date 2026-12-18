import { useEffect, useRef, useState } from "react";
import { hashKey, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useSearchParams } from "react-router-dom";
import { useLang } from "./i18n";
import { useToast } from "./toast";
import { errorText } from "./errors";

// placeholderData for lists: keep showing the last results only while the new query differs by
// `same` keys (paging by default), so a new tab, filter or search never shows the old tab's rows.
// hashKey ignores the order of object keys, as the query cache does.
const keyWithout = (queryKey, same) => hashKey(JSON.parse(JSON.stringify(queryKey, (k, v) => (same.includes(k) ? undefined : v))));
export const keepWhilePaging = (queryKey, same = ["page"]) => (previousData, previousQuery) =>
  previousQuery && keyWithout(previousQuery.queryKey, same) === keyWithout(queryKey, same) ? previousData : undefined;

// Load every tab of a page in the background as soon as the page opens, so switching tabs shows its
// list at once from the cache (and quietly refreshes it if it's getting old). Fresh ones aren't fetched again.
export function usePrefetch(queries) {
  const queryClient = useQueryClient();
  const latest = useRef(queries);
  latest.current = queries;
  const signature = hashKey(queries.map((q) => q.queryKey));
  useEffect(() => {
    latest.current.forEach((query) => queryClient.prefetchQuery(query));
  }, [signature, queryClient]);
}

// The queries behind each tab of a filtered list: the same filters with `field` set to each tab's value
// ("" is "All"). Switching tabs starts at page 1, as useFilters does.
export function tabQueries(name, fetch, filters, values, field = "status") {
  return values.map((value) => {
    const { page: _page, [field]: _current, ...rest } = filters;
    const next = value ? { ...rest, [field]: value } : rest;
    return { queryKey: [name, next], queryFn: () => fetch(next) };
  });
}

// A mutation that refreshes everything on screen afterwards: most actions here change several
// records at once (accepting an offer touches the post, the offer, a contract and notifications).
export function useAction(mutationFn, { success, onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const { t } = useLang();
  return useMutation({
    mutationFn,
    onSuccess: async (data, vars) => {
      if (success) toast(success);
      await onSuccess?.(data, vars);
      queryClient.invalidateQueries();
    },
    onError: (err) => {
      if (onError?.(err) !== true) toast(errorText(err, t), "error");
      if (err.status === 409) queryClient.invalidateQueries();
    },
  });
}

// Form state plus the backend's per-field errors
export function useForm(initial) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => (e[name] ? { ...e, [name]: undefined } : e));
  };
  return {
    values,
    errors,
    set,
    setErrors,
    bind: (name) => ({ name, value: values[name] ?? "", error: errors[name], onChange: (e) => set(name, e.target.value) }),
    // Returns true when the errors were shown next to their fields
    takeErrors: (err) => {
      if (!err.errors?.length) return false;
      setErrors(Object.fromEntries(err.errors.map((e) => [e.field, e.message])));
      requestAnimationFrame(() => document.querySelector('[aria-invalid="true"]')?.focus());
      return err.errors.every((e) => e.field in values);
    },
  };
}

// List filters live in the URL, so back, refresh and shared links keep them
export function useFilters() {
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(params);
  const setFilter = (name, value) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(name, value);
        else next.delete(name);
        if (name !== "page") next.delete("page");
        return next;
      },
      { replace: name !== "page" }
    );
  const setFilters = (next) => setParams(Object.fromEntries(Object.entries(next).filter(([, v]) => v)), { replace: true });
  return { filters, setFilter, setFilters, clear: () => setParams({}, { replace: true }) };
}

// A small panel under a button: closes on Escape, a click or focus elsewhere, and page changes.
// Spread `box` on the wrapper and `trigger` on the button.
export function usePopover() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const triggerRef = useRef(null);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onPointer = (e) => !boxRef.current.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      triggerRef.current.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  return {
    open,
    setOpen,
    box: { ref: boxRef, onBlur: (e) => e.relatedTarget && !boxRef.current.contains(e.relatedTarget) && setOpen(false) },
    trigger: { ref: triggerRef, type: "button", "aria-expanded": open, onClick: () => setOpen(!open) },
  };
}

// True when the person asked their device for less motion
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useDebounced(value, delay = 350) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · Shatably` : "Shatably | شطبلي";
  }, [title]);
}
