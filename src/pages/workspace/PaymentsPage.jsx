import { useState } from "react";

export default function PaymentsPage() {
  const [balance, setBalance] = useState(32500);
  const [payoutWallet, setPayoutWallet] = useState("01098765432");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [ledger, setLedger] = useState([
    { id: "tx-1", label: "Milestone #1 — Gypsum & Lighting", amount: 18500, type: "CREDIT" },
    { id: "tx-2", label: "Milestone #2 — Plumbing Rough-In", amount: 14000, type: "CREDIT" },
  ]);

  const handleTransfer = (e) => {
    e.preventDefault();
    const amt = Number(withdrawAmount);
    if (!amt || amt <= 0 || amt > balance) return;
    setBalance((b) => b - amt);
    setLedger((prev) => [
      { id: `tx-${Date.now()}`, label: `Payout to Wallet (${payoutWallet})`, amount: -amt, type: "DEBIT" },
      ...prev,
    ]);
    setWithdrawAmount("");
  };

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      <section className="sh-card" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
        <div>
          <span style={{ fontSize: "13px", color: "var(--ink-secondary)" }}>Available Wallet Balance</span>
          <div className="tabular-nums" style={{ fontSize: "28px", fontWeight: 700, marginTop: "4px" }}>
            {balance.toLocaleString()} EGP
          </div>
        </div>
        <form onSubmit={handleTransfer} style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
          <input
            className="sh-input"
            style={{ width: "170px" }}
            value={payoutWallet}
            onChange={(e) => setPayoutWallet(e.target.value)}
            placeholder="Payout wallet number"
          />
          <input
            className="sh-input tabular-nums"
            style={{ width: "140px" }}
            type="number"
            min="1"
            max={balance}
            value={withdrawAmount}
            onChange={(e) => setWithdrawAmount(e.target.value)}
            placeholder="Amount (EGP)"
          />
          <button type="submit" className="sh-btn sh-btn--bronze">
            Transfer Payout
          </button>
        </form>
      </section>

      <section className="sh-card">
        <h2 style={{ margin: "0 0 12px", fontSize: "18px" }}>Balance &amp; Transfer Log</h2>
        <div style={{ display: "grid", gap: "8px" }}>
          {ledger.map((row) => (
            <div
              key={row.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 12px",
                border: "1px solid var(--border-stone)",
                borderRadius: "8px",
                background: "var(--bg-canvas)",
              }}
            >
              <span>{row.label}</span>
              <strong
                className="tabular-nums"
                style={{ color: row.amount >= 0 ? "var(--accent-bronze-hover)" : "var(--ink-primary)" }}
              >
                {row.amount >= 0 ? `+${row.amount.toLocaleString()}` : row.amount.toLocaleString()} EGP
              </strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
