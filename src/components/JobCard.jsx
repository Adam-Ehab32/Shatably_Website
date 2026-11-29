import { getTradeLabel } from "../constants/trades.js";
import { formatCurrency, formatDate } from "../utils/formatters.js";

export default function JobCard({ job, onOpen }) {
  return (
    <article className="jf-card" onClick={() => onOpen(job)}>
      {job.photos[0] ? (
        <img src={job.photos[0]} alt="" className="jf-card__cover" />
      ) : (
        <div className="jf-card__cover jf-card__cover--placeholder" />
      )}

      <div className="jf-card__body">
        <div className="jf-card__top">
          <h3 className="jf-card__title">{job.title}</h3>
          {job.has_applied && <span className="jf-badge jf-badge--success">Applied</span>}
        </div>

        <p className="jf-card__meta">
          {job.property_type} · {job.location}
        </p>

        <div className="jf-card__trades">
          {job.trades.map((trade) => (
            <span key={trade.type} className="jf-badge jf-badge--accent">
              {getTradeLabel(trade.type)} ×{trade.count}
            </span>
          ))}
        </div>

        <div className="jf-card__footer">
          <div>
            <p className="jf-card__label">Budget</p>
            <p className="jf-card__price">{formatCurrency(job.budget)}</p>
          </div>
          <p className="jf-card__date">Posted {formatDate(job.created_at)}</p>
        </div>

        <button type="button" className="jf-btn jf-btn--secondary jf-btn--sm" onClick={() => onOpen(job)}>
          View details
        </button>
      </div>
    </article>
  );
}
