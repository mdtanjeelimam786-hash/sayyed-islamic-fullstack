import { useMemo, useState } from "react";
import { Calculator, CheckCircle2, Info } from "lucide-react";
import Layout from "../components/Layout";

const CURRENCIES = [
  { code: "USD", symbol: "$", goldPerGram: 85, silverPerGram: 1.05 },
  { code: "INR", symbol: "₹", goldPerGram: 7400, silverPerGram: 92 },
  { code: "SAR", symbol: "﷼", goldPerGram: 320, silverPerGram: 3.9 },
  { code: "AED", symbol: "د.إ", goldPerGram: 315, silverPerGram: 3.85 },
  { code: "GBP", symbol: "£", goldPerGram: 68, silverPerGram: 0.84 },
  { code: "EUR", symbol: "€", goldPerGram: 79, silverPerGram: 0.96 },
  { code: "PKR", symbol: "₨", goldPerGram: 23800, silverPerGram: 295 }
];

export default function Zakat() {
  const [currencyCode, setCurrencyCode] = useState("USD");
  const [nisabBasis, setNisabBasis] = useState("silver"); // "silver" | "gold"

  const currency = CURRENCIES.find(c => c.code === currencyCode) || CURRENCIES[0];

  const [goldRate, setGoldRate] = useState(currency.goldPerGram);
  const [silverRate, setSilverRate] = useState(currency.silverPerGram);

  const [cash, setCash] = useState("");
  const [goldSilverVal, setGoldSilverVal] = useState("");
  const [investments, setInvestments] = useState("");
  const [businessAssets, setBusinessAssets] = useState("");
  const [receivables, setReceivables] = useState("");
  const [debts, setDebts] = useState("");

  const handleCurrencyChange = nextCode => {
    setCurrencyCode(nextCode);
    const nextCurr = CURRENCIES.find(c => c.code === nextCode);
    if (nextCurr) {
      setGoldRate(nextCurr.goldPerGram);
      setSilverRate(nextCurr.silverPerGram);
    }
  };

  const summary = useMemo(() => {
    const num = v => Math.max(0, Number(v) || 0);
    const grossAssets =
      num(cash) + num(goldSilverVal) + num(investments) + num(businessAssets) + num(receivables);
    const liabilities = num(debts);
    const netWealth = Math.max(0, grossAssets - liabilities);

    const nisabThreshold =
      nisabBasis === "gold" ? 87.48 * num(goldRate) : 612.36 * num(silverRate);
    const eligible = netWealth >= nisabThreshold && nisabThreshold > 0;
    const zakatDue = eligible ? netWealth * 0.025 : 0;

    return { grossAssets, liabilities, netWealth, nisabThreshold, eligible, zakatDue };
  }, [cash, goldSilverVal, investments, businessAssets, receivables, debts, nisabBasis, goldRate, silverRate]);

  const fmt = val =>
    `${currency.symbol}${val.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;

  return (
    <Layout>
      <div className="page-banner">
        <div>
          <span className="eyebrow">
            <Calculator size={13} /> PURIFY YOUR WEALTH
          </span>
          <h1>Zakat Calculator</h1>
          <p>Calculate your annual 2.5% Zakat across cash, gold, investments, and business assets.</p>
        </div>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <select
            aria-label="Currency"
            className="lux-select"
            style={{ width: 140 }}
            value={currencyCode}
            onChange={e => handleCurrencyChange(e.target.value)}
          >
            {CURRENCIES.map(c => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid-2" style={{ gridTemplateColumns: "1.2fr 0.85fr" }}>
        {/* Asset Inputs */}
        <section className="panel-card">
          <h2 className="serif" style={{ fontSize: 22, margin: "0 0 6px" }}>
            Zakatable Assets &amp; Liabilities
          </h2>
          <p style={{ margin: "0 0 14px", fontSize: 12.5, color: "#9eb3a7" }}>
            Enter assets held for one full lunar year (Hawl).
          </p>

          <div className="grid-2">
            <div>
              <label className="field-label" htmlFor="z-cash">Cash &amp; Bank Balances ({currency.symbol})</label>
              <input id="z-cash" type="number" min="0" className="lux-input" placeholder="0" value={cash} onChange={e => setCash(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="z-gold">Gold &amp; Silver Value ({currency.symbol})</label>
              <input id="z-gold" type="number" min="0" className="lux-input" placeholder="0" value={goldSilverVal} onChange={e => setGoldSilverVal(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="z-inv">Shares &amp; Investments ({currency.symbol})</label>
              <input id="z-inv" type="number" min="0" className="lux-input" placeholder="0" value={investments} onChange={e => setInvestments(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="z-biz">Business Goods &amp; Inventory ({currency.symbol})</label>
              <input id="z-biz" type="number" min="0" className="lux-input" placeholder="0" value={businessAssets} onChange={e => setBusinessAssets(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="z-rec">Money Owed To You ({currency.symbol})</label>
              <input id="z-rec" type="number" min="0" className="lux-input" placeholder="0" value={receivables} onChange={e => setReceivables(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="z-debts">Immediate Debts Deducted ({currency.symbol})</label>
              <input id="z-debts" type="number" min="0" className="lux-input" placeholder="0" value={debts} onChange={e => setDebts(e.target.value)} />
            </div>
          </div>

          <div style={{ marginTop: 18, paddingTop: 14, borderTop: "1px solid rgba(223,184,96,0.16)" }}>
            <span className="eyebrow">NISAB STANDARD &amp; METAL RATES</span>
            <div className="method-pills" style={{ marginTop: 10 }}>
              <button
                type="button"
                className={`method-pill ${nisabBasis === "silver" ? "active" : ""}`}
                onClick={() => setNisabBasis("silver")}
              >
                Silver Nisab (612.36g)
              </button>
              <button
                type="button"
                className={`method-pill ${nisabBasis === "gold" ? "active" : ""}`}
                onClick={() => setNisabBasis("gold")}
              >
                Gold Nisab (87.48g)
              </button>
            </div>

            <div className="grid-2">
              <div>
                <label className="field-label" htmlFor="rate-silver">Silver Price / gram ({currency.symbol})</label>
                <input
                  id="rate-silver"
                  type="number"
                  step="0.01"
                  className="lux-input"
                  value={silverRate}
                  onChange={e => setSilverRate(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label" htmlFor="rate-gold">Gold Price / gram ({currency.symbol})</label>
                <input
                  id="rate-gold"
                  type="number"
                  step="0.01"
                  className="lux-input"
                  value={goldRate}
                  onChange={e => setGoldRate(e.target.value)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Summary Output */}
        <section className="panel-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div>
            <span className="eyebrow">ZAKAT CALCULATION SUMMARY</span>
            <h2 className="serif" style={{ fontSize: 22, margin: "6px 0 16px" }}>
              Your Annual Obligation
            </h2>

            <div style={{ display: "grid", gap: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, paddingBottom: 8, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <span style={{ color: "#9eb3a7" }}>Total Zakatable Assets</span>
                <strong>{fmt(summary.grossAssets)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, paddingBottom: 8, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <span style={{ color: "#9eb3a7" }}>Deductible Liabilities</span>
                <strong>- {fmt(summary.liabilities)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, paddingBottom: 8, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <span style={{ color: "#9eb3a7" }}>Net Zakatable Wealth</span>
                <strong style={{ color: "#f6e09a" }}>{fmt(summary.netWealth)}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13.5, paddingBottom: 8, borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                <span style={{ color: "#9eb3a7" }}>Current Nisab Threshold</span>
                <strong>{fmt(summary.nisabThreshold)}</strong>
              </div>
            </div>

            <div
              style={{
                marginTop: 20,
                padding: 20,
                borderRadius: 14,
                border: "1px solid rgba(240,215,140,0.48)",
                background: "linear-gradient(145deg, rgba(223,184,96,0.16), rgba(6,24,18,0.85))",
                textAlign: "center"
              }}
            >
              <div style={{ fontSize: 11, letterSpacing: 1.5, color: "#dfb860", fontWeight: 700 }}>
                ESTIMATED ZAKAT PAYABLE (2.5%)
              </div>
              <div className="serif" style={{ fontSize: 42, fontWeight: 700, color: "#fdf5dc", margin: "8px 0" }}>
                {fmt(summary.zakatDue)}
              </div>
              <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 12, color: summary.eligible ? "#6ee7b7" : "#c7d1c8" }}>
                <CheckCircle2 size={14} />
                <span>
                  {summary.eligible
                    ? "Your net wealth exceeds Nisab — Zakat is due."
                    : "Net wealth is currently below the Nisab threshold."}
                </span>
              </div>
            </div>
          </div>

          <div className="alert-info" style={{ display: "flex", gap: 9, alignItems: "flex-start" }}>
            <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
            <span>
              Always consult a qualified local scholar for complex assets such as retirement accounts,
              precious stones, or business debt schedules.
            </span>
          </div>
        </section>
      </div>
    </Layout>
  );
}
