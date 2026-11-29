import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import JobCard from "../../components/JobCard.jsx";
import JobFilters from "../../components/job/JobFilters.jsx";
import JobDetailsModal from "../../components/job/JobDetailsModal.jsx";

import { jobService } from "../../services/jobService.js";
import { useDebounce } from "../../hooks/useDebounce.js";
import { usePagination } from "../../hooks/usePagination.js";
import { JOBS_PAGE_SIZE } from "../../constants/jobs.js";
import "../styles/jobfeed.css";

const INITIAL_FILTERS = {
    search: "",
    trade: "",
    governorate: "",
    propertyType: "",
    minBudget: "",
    maxBudget: "",
    sort: "newest",
};

export default function JobFeedPage() {
  const navigate = useNavigate();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const { page, setPage } = usePagination(1);
  const [data, setData] = useState({ items: [], total: 0 });
  const [status, setStatus] = useState("loading");
  const [selectedJob, setSelectedJob] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const search = useDebounce(filters.search, 400);
  const minBudget = useDebounce(filters.minBudget, 400);
  const maxBudget = useDebounce(filters.maxBudget, 400);
  const { trade, governorate, propertyType, sort } = filters;

  useEffect(() => {
    let ignore = false;
    setStatus("loading");

    jobService
      .getJobs({
        search, trade, governorate, propertyType, minBudget, maxBudget, sort,
        page, pageSize: JOBS_PAGE_SIZE,
      })
      .then((result) => {
        if (ignore) return;
        setData(result);
        setStatus("success");
      })
      .catch(() => {
        if (!ignore) setStatus("error");
      });

    
    return () => {
      ignore = true;
    };
  }, [search, trade, governorate, propertyType, minBudget, maxBudget, sort, page, reloadKey]);

  const handleFilterChange = (name, value) => {
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const handleApply = (job) => navigate(`/provider/jobs/${job.post_id}/apply`);

  const totalPages = Math.max(1, Math.ceil(data.total / JOBS_PAGE_SIZE));

  return (
    <main className="jf-page">
      <section className="jf-panel">
        <header className="jf-header">
          <h1 className="jf-title">Job Feed</h1>
          <p className="jf-subtitle">Browse open jobs and send your offer.</p>
        </header>

        <JobFilters filters={filters} onChange={handleFilterChange} onReset={handleReset} />
      </section>

      {status === "loading" && <div className="jf-loading" role="status">
          <div className="jf-spinner" />
          <p className="jf-loading__text">Loading jobs...</p>
        </div>}

      {status === "error" && (
        <div className="jf-empty">
          <h3 className="jf-empty__title">Could not load jobs</h3>
          <p className="jf-empty__text">Something went wrong while loading the jobs.</p>
          <div className="jf-empty__action">
            <button type="button" className="jf-btn jf-btn--primary" onClick={() => setReloadKey((key) => key + 1)}>
              Try again
            </button>
          </div>
        </div>
      )}

      {status === "success" && data.items.length === 0 && (
        <div className="jf-empty">
          <h3 className="jf-empty__title">No jobs match your filters</h3>
          <p className="jf-empty__text">Try changing or resetting the filters.</p>
          <div className="jf-empty__action">
            <button type="button" className="jf-btn jf-btn--secondary" onClick={handleReset}>
              Reset filters
            </button>
          </div>
        </div>
      )}

      {status === "success" && data.items.length > 0 && (
        <>
          <p className="jf-results">
            {data.total} open jobs
          </p>

          <div className="jf-grid">
            {data.items.map((job) => (
              <JobCard key={job.post_id} job={job} onOpen={setSelectedJob} />
            ))}
          </div>

          <nav className="jf-pagination" aria-label="Pagination">
            <button type="button" className="jf-btn jf-btn--secondary jf-btn--sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              Previous
            </button>
            <span className="jf-pagination__info">Page {page} of {totalPages}</span>
            <button type="button" className="jf-btn jf-btn--secondary jf-btn--sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              Next
            </button>
          </nav>
        </>
      )}

      <JobDetailsModal job={selectedJob} onClose={() => setSelectedJob(null)} onApply={handleApply} />
    </main>
  );
}
