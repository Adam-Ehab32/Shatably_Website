import { useEffect } from "react";
import { getTradeLabel } from "../../constants/trades.js";
import { formatCurrency, formatDate } from "../../utils/formatters.js";

export default function JobDetailsModal({ job, onClose, onApply }) {
  
  useEffect(() => {
    if (!job) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [job, onClose]);

  if (!job) return null;

  return (
    <div className="jf-overlay" onClick={onClose}>
      <div
        className="jf-modal"
        role="dialog"
        aria-modal="true"
        aria-label={job.title}
        onClick={(event) => event.stopPropagation()}
      >
        <div className="jf-modal__header">
          <h2 className="jf-modal__title">{job.title}</h2>
          <button type="button" className="jf-modal__close" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>

        <div className="jf-modal__body">
          {job.photos.length > 0 && (
            <div className="jf-photos">
              {job.photos.map((url) => (
                <img key={url} src={url} alt="" />
              ))}
            </div>
          )}

          <dl className="jf-details">
            <div>
              <dt className="jf-detail__label">Budget</dt>
              <dd className="jf-detail__value">{formatCurrency(job.budget)}</dd>
            </div>
            <div>
              <dt className="jf-detail__label">Location</dt>
              <dd className="jf-detail__value">{job.location}</dd>
            </div>
            <div>
              <dt className="jf-detail__label">Property</dt>
              <dd className="jf-detail__value">{job.property_type}</dd>
            </div>
            <div>
              <dt className="jf-detail__label">Space</dt>
              <dd className="jf-detail__value">{job.property_space} m²</dd>
            </div>
            <div>
              <dt className="jf-detail__label">Posted by</dt>
              <dd className="jf-detail__value">{job.client.fname} {job.client.lname}</dd>
            </div>
            <div>
              <dt className="jf-detail__label">Posted on</dt>
              <dd className="jf-detail__value">{formatDate(job.created_at)}</dd>
            </div>
          </dl>

          <h3 className="jf-section-title">Required trades</h3>
          <div className="jf-trades">
            {job.trades.map((trade) => (
              <span key={trade.type} className="jf-badge jf-badge--accent">
                {getTradeLabel(trade.type)} ×{trade.count}
              </span>
            ))}
          </div>

          <h3 className="jf-section-title">Description</h3>
          <p className="jf-text">{job.description}</p>
        </div>

        <div className="jf-modal__footer">
          <button type="button" className="jf-btn jf-btn--secondary" onClick={onClose}>
            Close
          </button>
          <button
            type="button"
            className="jf-btn jf-btn--primary"
            disabled={job.has_applied}
            onClick={() => onApply(job)}
          >
            {job.has_applied ? "Already applied" : "Apply now"}
          </button>
        </div>
      </div>
    </div>
  );
}
