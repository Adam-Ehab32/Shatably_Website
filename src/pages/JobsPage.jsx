import { useCallback, useEffect, useState } from "react";
import { jobService } from "../services/jobService.js";
import { TRADES } from "../constants/trades.js";
import FriendlyAlert from "../components/ui/FriendlyAlert.jsx";
import { buildFriendlyError } from "../utils/friendlyError.js";

const TRADE_ENUMS = [
  "PLUMBING",
  "ELECTRICAL",
  "PAINTING",
  "CARPENTRY",
  "TILING",
  "MARBLE_GRANITE",
  "PLASTERING",
  "GYPSUM_BOARD",
  "ALUMETAL",
  "HVAC",
  "FLOORING",
  "GLASS_MIRRORS",
  "IRONWORK",
  "INTERIOR_DESIGN",
  "LANDSCAPING",
  "SMART_HOME",
];

export default function JobsPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorAlert, setErrorAlert] = useState(null);
  const [photos, setPhotos] = useState([]);

  const [filters, setFilters] = useState({
    q: "",
    trade: "",
    city: "",
    property_type: "",
    sort: "newest",
  });

  const [form, setForm] = useState({
    title: "",
    description: "",
    property_type: "Apartment",
    property_space: "",
    location: "",
    budget: "",
    tradeType: TRADES?.[0]?.value || "PLUMBING",
    tradeCount: "1",
  });

  const loadPosts = useCallback(async () => {
    setErrorAlert(null);
    try {
      setLoading(true);
      const res = await jobService.list({
        q: filters.q.trim() || undefined,
        trade: filters.trade || undefined,
        city: filters.city.trim() || undefined,
        property_type: filters.property_type.trim() || undefined,
        sort: filters.sort || "newest",
      });
      setPosts(res?.data?.items || []);
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    setErrorAlert(null);

    const countNum = Math.max(1, Math.min(50, Number(form.tradeCount) || 1));
    const payload = {
      title: form.title.trim(),
      ...(form.description.trim() ? { description: form.description.trim() } : {}),
      property_type: form.property_type.trim() || "Apartment",
      ...(form.property_space.trim() ? { property_space: form.property_space.trim() } : {}),
      location: form.location.trim(),
      ...(form.budget !== "" ? { budget: Number(form.budget) } : {}),
      trades: [{ type: form.tradeType, count: countNum }],
    };

    try {
      setSubmitting(true);
      await jobService.create(payload, photos);
      setForm({
        title: "",
        description: "",
        property_type: "Apartment",
        property_space: "",
        location: "",
        budget: "",
        tradeType: form.tradeType,
        tradeCount: "1",
      });
      setPhotos([]);
      await loadPosts();
    } catch (err) {
      setErrorAlert(err?.friendly || buildFriendlyError(err, document.documentElement.lang || "ar"));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="sh-card">
        <h1 style={{ margin: "0 0 6px", fontSize: "22px" }}>Create Job Post</h1>
        <p style={{ margin: "0 0 16px", color: "var(--ink-secondary)", fontSize: "14px" }}>
          Publishes directly to <code>/api/v1/posts</code> with trade requirements and optional photos (up to 10).
        </p>

        <form
          onSubmit={handleCreatePost}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
            gap: "12px",
          }}
        >
          <input
            className="sh-input"
            maxLength={150}
            placeholder="Title (e.g. Renovate kitchen)"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            required
          />

          <input
            className="sh-input"
            maxLength={50}
            placeholder="Property type (Apartment / Villa)"
            value={form.property_type}
            onChange={(e) => setForm((p) => ({ ...p, property_type: e.target.value }))}
            required
          />

          <input
            className="sh-input"
            maxLength={50}
            placeholder="Space (e.g. 120 m2)"
            value={form.property_space}
            onChange={(e) => setForm((p) => ({ ...p, property_space: e.target.value }))}
          />

          <input
            className="sh-input"
            maxLength={200}
            placeholder="Location (e.g. Nasr City, Cairo)"
            value={form.location}
            onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
            required
          />

          <input
            className="sh-input tabular-nums"
            type="number"
            min="0.01"
            step="0.01"
            placeholder="Budget (EGP)"
            value={form.budget}
            onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
          />

          <select
            className="sh-select"
            value={form.tradeType}
            onChange={(e) => setForm((p) => ({ ...p, tradeType: e.target.value }))}
          >
            {TRADE_ENUMS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <input
            className="sh-input tabular-nums"
            type="number"
            min="1"
            max="50"
            placeholder="Workers count"
            value={form.tradeCount}
            onChange={(e) => setForm((p) => ({ ...p, tradeCount: e.target.value }))}
            required
          />

          <input
            className="sh-input"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => setPhotos(Array.from(e.target.files || []).slice(0, 10))}
          />

          <input
            className="sh-input"
            style={{ gridColumn: "1 / -1" }}
            maxLength={5000}
            placeholder="Description & scope details (optional)"
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
          />

          <FriendlyAlert error={errorAlert} onDismiss={() => setErrorAlert(null)} style={{ gridColumn: "1 / -1" }} />

          <div style={{ gridColumn: "1 / -1" }}>
            <button type="submit" className="sh-btn sh-btn--bronze" disabled={submitting}>
              {submitting ? "Publishing..." : "Publish Post"}
            </button>
          </div>
        </form>
      </section>

      <section className="sh-card" style={{ display: "grid", gap: "12px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "10px",
          }}
        >
          <input
            className="sh-input"
            placeholder="Search title / description..."
            value={filters.q}
            onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value }))}
          />
          <input
            className="sh-input"
            placeholder="City filter..."
            value={filters.city}
            onChange={(e) => setFilters((p) => ({ ...p, city: e.target.value }))}
          />
          <select
            className="sh-select"
            value={filters.trade}
            onChange={(e) => setFilters((p) => ({ ...p, trade: e.target.value }))}
          >
            <option value="">All Trades</option>
            {TRADE_ENUMS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            className="sh-select"
            value={filters.sort}
            onChange={(e) => setFilters((p) => ({ ...p, sort: e.target.value }))}
          >
            <option value="newest">Newest</option>
            <option value="budget_high">Budget: High to Low</option>
            <option value="budget_low">Budget: Low to High</option>
          </select>
        </div>

        {loading ? (
          <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>Loading posts...</div>
        ) : posts.length === 0 ? (
          <div style={{ fontSize: "14px", color: "var(--ink-secondary)" }}>No matching posts found.</div>
        ) : (
          <div style={{ display: "grid", gap: "10px" }}>
            {posts.map((post) => (
              <article
                key={post.post_id}
                style={{
                  border: "1px solid var(--border-stone)",
                  borderRadius: "10px",
                  padding: "14px",
                  background: "var(--bg-canvas)",
                  display: "grid",
                  gap: "6px",
                }}
              >
                <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                  <strong>{post.title}</strong>
                  <span className="sh-tag sh-tag--bronze">{post.property_type}</span>
                  <span className="sh-tag">{post.status}</span>
                </div>
                <div className="tabular-nums" style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>
                  {post.location}
                  {post.property_space ? ` · ${post.property_space}` : ""}
                  {post.budget ? ` · Budget: ${Number(post.budget).toLocaleString()} EGP` : ""}
                </div>
                {(post.trades || []).length > 0 && (
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                    {post.trades.map((tr) => (
                      <span key={tr.type} className="sh-tag tabular-nums">
                        {tr.type} × {tr.count}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
