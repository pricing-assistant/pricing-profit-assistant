
"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "../supabase/client";
import { calculateTarget } from "../../lib/targets";

const money = (n: number) =>
  Number.isFinite(n)
    ? new Intl.NumberFormat("en-NG", {
        style: "currency",
        currency: "NGN",
        maximumFractionDigits: 0,
      }).format(n)
    : "—";

const num = (n: number) =>
  Number.isFinite(n)
    ? new Intl.NumberFormat("en-NG", {
        maximumFractionDigits: 0,
      }).format(n)
    : "—";

type ProductService = {
  name: string;
  monthlyQuantity: number;
  currentPrice: number;
  directCostPerUnit: number;
  targetMargin: number;
};

type CalcContext = {
  name?: string;
  businessModel?: "one" | "different";
  currentPrice?: number;
  expectedMonthlySales?: number;
  totalMonthlyBusinessCosts?: number;
  calculation?: {
    totalCost?: number;
    recommendedPrice?: number;
    currentProfit?: number;
    currentMargin?: number;
  };
  productsServices?: ProductService[];
};

const whatsapp =
  "https://wa.me/2348176967879?text=Hi%20Chioma%2C%20I%20just%20used%20the%20Pricing%20Profit%20Assistant%20and%20I%27d%20like%20to%20book%20a%20strategy%20session%20to%20help%20me%20hit%20my%20target.";

export default function Targets() {
  const supabase = createClient();
  const [target, setTarget] = useState("5000000");
  const [months, setMonths] = useState("3");
  const [price, setPrice] = useState("");
  const [cost, setCost] = useState("");
  const [capacity, setCapacity] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [businessModel, setBusinessModel] = useState<"one" | "different">("one");
  const [products, setProducts] = useState<ProductService[]>([]);
  const [sharedCosts, setSharedCosts] = useState(0);
  const [accessChecked, setAccessChecked] = useState(false);

  useEffect(() => {
  async function checkAccess() {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        window.location.href = "/login";
        return;
      }

      const response = await fetch("/api/access", {
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Unable to verify access.");
      }

      const access = await response.json();

      if (!access.active) {
        window.location.href = "/payment";
        return;
      }

      setAccessChecked(true);
    } catch {
      window.location.href = "/login";
    }
  }

  checkAccess();
}, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("pricingProfitCalculatorContext");
      if (!saved) return;

      const c: CalcContext = JSON.parse(saved);

      setLoaded(true);
      setBusinessName(c.name || "");
      setBusinessModel(c.businessModel || "one");

      if (c.currentPrice != null) setPrice(String(c.currentPrice));
      if (c.calculation?.totalCost != null) {
        setCost(String(Math.round(c.calculation.totalCost)));
      }
      if (c.expectedMonthlySales != null) {
        setCapacity(String(c.expectedMonthlySales));
      }

      setSharedCosts(Number(c.totalMonthlyBusinessCosts) || 0);

      if (c.productsServices?.length) {
        setProducts(
          c.productsServices.map((item) => ({
            name: item.name || "",
            monthlyQuantity: Number(item.monthlyQuantity) || 0,
            currentPrice: Number(item.currentPrice) || 0,
            directCostPerUnit: Number(item.directCostPerUnit) || 0,
            targetMargin: Number(item.targetMargin) || 0,
          }))
        );
      }
    } catch {
      // Ignore saved data that cannot be read.
    }
  }, []);

  const updateQuantity = (index: number, value: string) => {
    setProducts((previous) =>
      previous.map((item, i) =>
        i === index
          ? { ...item, monthlyQuantity: Math.max(Number(value) || 0, 0) }
          : item
      )
    );
  };

  const totalMonthlyRevenue = products.reduce(
    (total, item) => total + item.currentPrice * item.monthlyQuantity,
    0
  );

  const productResults = products.map((item) => {
    const revenue = item.currentPrice * item.monthlyQuantity;

    const revenueShare =
      totalMonthlyRevenue > 0 ? revenue / totalMonthlyRevenue : 0;

    const allocatedBusinessCost = sharedCosts * revenueShare;

    const businessCostPerUnit =
      item.monthlyQuantity > 0
        ? allocatedBusinessCost / item.monthlyQuantity
        : 0;

    const totalCostPerUnit =
      item.directCostPerUnit + businessCostPerUnit;

    const profitPerUnit = Math.round(
  item.currentPrice - totalCostPerUnit
);

const monthlyProfit = profitPerUnit * item.monthlyQuantity;
    const targetMargin = Math.min(
      Math.max(item.targetMargin, 0),
      0.99
    );

    const recommendedPrice =
      totalCostPerUnit / Math.max(1 - targetMargin, 0.01);

    return {
      ...item,
      revenue,
      revenueShare,
      allocatedBusinessCost,
      businessCostPerUnit,
      totalCostPerUnit,
      profitPerUnit,
      monthlyProfit,
      recommendedPrice,
    };
  });

  const totalExpectedProfit = productResults.reduce(
    (total, item) => total + item.monthlyProfit,
    0
  );

  const totalMonthlyQuantity = products.reduce(
    (total, item) => total + item.monthlyQuantity,
    0
  );

  const targetAmount = Math.max(Number(target) || 0, 0);
  const periodMonths = Math.max(Number(months) || 1, 1);
  const monthlyProfitTarget = targetAmount / periodMonths;

  const profitGap = monthlyProfitTarget - totalExpectedProfit;

  const singleResult = useMemo(
    () =>
      calculateTarget({
        targetType: "profit",
        targetAmount,
        periodMonths,
        sellingPrice: Number(price) || 0,
        totalCostPerUnit: Number(cost) || 0,
        monthlyCapacity: Number(capacity) || 0,
      }),
    [targetAmount, periodMonths, price, cost, capacity]
  );

  const startOver = () => {
    localStorage.removeItem("pricingProfitCalculatorContext");
    window.location.href = "/";
  };

    if (!accessChecked) {
    return <div>Checking your access...</div>;
  }

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-top">
          <div>
            <p className="eyebrow">THE CHIOMA.ENI FRAMEWORK</p>
            <h1>
              Set your target.
              <br />
              See what you need.
            </h1>
          </div>
          <button className="reset-button" onClick={startOver}>
            Start over
          </button>
        </div>

        <p className="sub">
          Set the profit you want to make and see what your current numbers
          can achieve.
        </p>

        {loaded ? (
          <div className="context-pill">
            ✓ Pricing numbers loaded
            {businessName ? ` for ${businessName}` : ""}
          </div>
        ) : (
          <div className="context-pill">
            Go back to pricing first so your numbers can load here.
          </div>
        )}
      </section>

      <section className="card">
        <div className="grid">
          <label>
            How much profit do you want? (₦)
            <input
              type="number"
              min="0"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
          </label>

          <label>
            How long? (months)
            <input
              type="number"
              min="1"
              value={months}
              onChange={(e) => setMonths(e.target.value)}
            />
          </label>
        </div>

        {businessModel === "different" ? (
          <>
            <div className="results">
              <p className="eyebrow">YOUR PRODUCTS AND SERVICES</p>

              <p className="hint">
                These are your current prices and expected monthly quantities.
                You can change the quantities to test different sales levels.
              </p>

              {products.length === 0 ? (
                <p>No product information was loaded. Go back to pricing.</p>
              ) : (
                productResults.map((item, index) => (
                  <div className="product-card" key={index}>
                    <div className="section-heading">
                      <h3>{item.name || `Product/service ${index + 1}`}</h3>
                    </div>

                    <div className="line">
                      <span>Current selling price</span>
                      <strong>{money(item.currentPrice)}</strong>
                    </div>

                    <div className="line">
                      <span>Direct cost per unit</span>
                      <strong>{money(item.directCostPerUnit)}</strong>
                    </div>

                    <div className="line">
                      <span>Allocated business cost per unit</span>
                      <strong>{money(item.businessCostPerUnit)}</strong>
                    </div>

                    <div className="line total">
                      <span>Total cost per unit</span>
                      <strong>{money(item.totalCostPerUnit)}</strong>
                    </div>

                    <div className="line">
                      <span>Profit per sale</span>
                      <strong>{money(item.profitPerUnit)}</strong>
                    </div>

                    <div className="line">
                      <span>Expected monthly profit</span>
                      <strong>{money(item.monthlyProfit)}</strong>
                    </div>

                    <label>
                      Expected sales per month
                      <input
                        type="number"
                        min="0"
                        value={item.monthlyQuantity}
                        onChange={(e) =>
                          updateQuantity(index, e.target.value)
                        }
                      />
                    </label>

                    <div className="recommend">
                      <span>Suggested price at your chosen profit margin</span>
                      <strong>{money(item.recommendedPrice)}</strong>
                      <small>
                        Based on your current costs and target margin.
                      </small>
                    </div>
                  </div>
                ))
              )}

              <div className="recommend">
                <span>Total expected monthly profit</span>
                <strong>{money(totalExpectedProfit)}</strong>
                <small>
                  From {num(totalMonthlyQuantity)} expected sales/jobs per
                  month across all products and services.
                </small>
              </div>

              <div className="recommend">
                <span>Your monthly profit target</span>
                <strong>{money(monthlyProfitTarget)}</strong>
                <small>
                  Your {money(targetAmount)} target divided across{" "}
                  {periodMonths} months.
                </small>
              </div>

              <div className="recommend">
                <span>
                  {profitGap > 0 ? "Additional monthly profit needed" : "Profit above monthly target"}
                </span>
                <strong>{money(Math.abs(profitGap))}</strong>
                <small>
                  {profitGap > 0
                    ? "This is the extra profit you need each month to reach your target."
                    : "Your current expected profit meets or exceeds your monthly target."}
                </small>
              </div>
            </div>

            <div className="explanation">
              <h3>What this means</h3>

              {totalExpectedProfit >= monthlyProfitTarget ? (
                <p>
                  Your current expected monthly profit is enough to meet your
                  target. Keep in mind that this depends on making the sales
                  quantities you entered.
                </p>
              ) : (
                <p>
                  At your current prices and expected sales quantities, you
                  are below your target by{" "}
                  <strong>{money(profitGap)} per month</strong>.
                  You may need to increase sales, improve your prices, reduce
                  costs, or review your target timeline.
                </p>
              )}

              <p>
                Your shared business costs are allocated according to each
                product or service's share of total expected monthly revenue.
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="imported-box">
              <div>
                <span>Price per sale</span>
                <strong>{money(Number(price) || 0)}</strong>
              </div>
              <div>
                <span>Total cost per sale</span>
                <strong>{money(Number(cost) || 0)}</strong>
              </div>
              <div>
                <span>Current capacity/month</span>
                <strong>{num(Number(capacity) || 0)}</strong>
              </div>
            </div>

            <details className="manual-edit">
              <summary>Need to change these numbers?</summary>
              <div className="grid">
                <label>
                  Selling price per sale (₦)
                  <input
                    type="number"
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                  />
                </label>
                <label>
                  Total cost per sale (₦)
                  <input
                    type="number"
                    min="0"
                    value={cost}
                    onChange={(e) => setCost(e.target.value)}
                  />
                </label>
              </div>
              <label>
                How many can you realistically sell/make per month?
                <input
                  type="number"
                  min="0"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                />
              </label>
            </details>

            <div className="results">
              <p className="eyebrow">YOUR NUMBERS</p>
              <div className="target-table-wrap">
                <table className="target-table">
                  <tbody>
                    <tr>
                      <th>Your profit target</th>
                      <td>{money(singleResult.targetAmount)}</td>
                    </tr>
                    <tr>
                      <th>Price per sale</th>
                      <td>{money(singleResult.sellingPrice)}</td>
                    </tr>
                    <tr>
                      <th>Cost per sale</th>
                      <td>{money(singleResult.totalCostPerUnit)}</td>
                    </tr>
                    <tr>
                      <th>Profit per sale</th>
                      <td>{money(singleResult.profitPerUnit)}</td>
                    </tr>
                    <tr>
                      <th>Current capacity</th>
                      <td>{num(singleResult.monthlyCapacity)} per month</td>
                    </tr>
                    <tr>
                      <th>Sales needed</th>
                      <td>
                        {num(singleResult.requiredTotalSales)} in{" "}
                        {singleResult.periodMonths} months
                      </td>
                    </tr>
                    <tr>
                      <th>Sales needed each month</th>
                      <td>{num(singleResult.monthlySales)}</td>
                    </tr>
                    <tr>
                      <th>Sales needed each week</th>
                      <td>{num(singleResult.weeklySales)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="explanation">
              <h3>What this means</h3>
              {singleResult.monthlyCapacity > 0 ? (
                <>
                  <p>
                    You need to sell{" "}
                    <strong>{num(singleResult.monthlySales)} each month</strong>{" "}
                    to reach your profit target.
                  </p>
                  {singleResult.monthlySales > singleResult.monthlyCapacity ? (
                    <>
                      <p>
                        Your current capacity is{" "}
                        <strong>{num(singleResult.monthlyCapacity)} per month</strong>.
                        You need to sell more than this, or review your price
                        and timeline.
                      </p>
                      <p>
                        To keep your current capacity, each sale needs to
                        generate about{" "}
                        <strong>{money(singleResult.requiredUnitResult)} profit</strong>.
                        That means a selling price of about{" "}
                        <strong>{money(singleResult.requiredPriceAtCapacity)}</strong>.
                      </p>
                    </>
                  ) : (
                    <p>
                      Your current capacity is enough for the sales you need.
                      You still need enough customers to make those sales.
                    </p>
                  )}
                </>
              ) : (
                <p>
                  Enter your monthly capacity so I can show you how many sales
                  you need.
                </p>
              )}
            </div>
          </>
        )}

        <div className="strategy-cta">
          <h3>Want to know how to hit this target?</h3>
          <p>
            The numbers show you what you need. The next step is to work out
            <strong> how to get there</strong> — your pricing, offer, sales and
            action plan.
          </p>
          <p>Would you like to generate a strategy to hit this?</p>
          <a
            className="ai-button"
            href={whatsapp}
            target="_blank"
            rel="noreferrer"
          >
            Book a strategy session with Chioma →
          </a>
        </div>
      </section>

      <p className="back">
        <a href="/">← Back to pricing</a>
      </p>
    </main>
  );
}
