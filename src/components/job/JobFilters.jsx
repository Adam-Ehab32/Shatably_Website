import { TRADES } from "../../constants/trades.js";
import { PROPERTY_TYPES, SORT_OPTIONS } from "../../constants/jobs.js";
import { EGYPT_GOVERNORATES } from "../../pages/RegisterPage.jsx";

export default function JobFilters({ filters, onChange, onReset }) {
  const update = (name) => (event) => onChange(name, event.target.value);

  return (
    <section className="jf-filters">
      <div className="jf-filters__grid">
        <div className="jf-field jf-filters__search">
          <label className="jf-label" htmlFor="search">Search</label>
          <input
            id="search"
            className="jf-control"
            type="search"
            placeholder="Search by title or description"
            value={filters.search}
            onChange={update("search")}
          />
        </div>

        <div className="jf-field">
          <label className="jf-label" htmlFor="trade">Trade</label>
          <select id="trade" className="jf-control" value={filters.trade} onChange={update("trade")}>
            <option value="">All trades</option>
            {TRADES.map((trade) => (
              <option key={trade.id} value={trade.id}>{trade.label}</option>
            ))}
          </select>
        </div>

        <div className="jf-field">
          <label className="jf-label" htmlFor="governorate">Governorate</label>
          <select id="governorate" className="jf-control" value={filters.governorate} onChange={update("governorate")}>
            <option value="">All governorates</option>
            {EGYPT_GOVERNORATES.map((gov) => (
              <option key={gov.id} value={gov.name}>{gov.name}</option>
            ))}
          </select>
        </div>

        <div className="jf-field">
          <label className="jf-label" htmlFor="propertyType">Property type</label>
          <select id="propertyType" className="jf-control" value={filters.propertyType} onChange={update("propertyType")}>
            <option value="">All types</option>
            {PROPERTY_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div className="jf-field">
          <label className="jf-label" htmlFor="minBudget">Min budget</label>
          <input
            id="minBudget"
            className="jf-control"
            type="number"
            min="0"
            inputMode="numeric"
            value={filters.minBudget}
            onChange={update("minBudget")}
          />
        </div>

        <div className="jf-field">
          <label className="jf-label" htmlFor="maxBudget">Max budget</label>
          <input
            id="maxBudget"
            className="jf-control"
            type="number"
            min="0"
            inputMode="numeric"
            value={filters.maxBudget}
            onChange={update("maxBudget")}
          />
        </div>

        <div className="jf-field">
          <label className="jf-label" htmlFor="sort">Sort by</label>
          <select id="sort" className="jf-control" value={filters.sort} onChange={update("sort")}>
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="jf-filters__actions">
        <button type="button" className="jf-btn jf-btn--ghost jf-btn--sm" onClick={onReset}>
          Reset filters
        </button>
      </div>
    </section>
  );
}
