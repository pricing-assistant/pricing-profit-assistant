"use client";

import { useEffect, useMemo, useState } from "react";
import {
  calculatePricing,
  calculateTotalMonthlyQuantity,
  calculateOperatingCostPerJob,
  calculateProductServiceCost,
} from "../lib/pricing";

type Cost = {
  name: string;
  amount: string;
};

type ProductService = {
  name: string;
  monthlyQuantity: string;
  price: string;
  margin: string;
  direct: Cost[];
  unitsPerBatch: string;
};

const emptyCost = (): Cost => ({
  name: "",
  amount: "",
});

const emptyProductService = (): ProductService => ({
  name: "",
  monthlyQuantity: "",
  price: "",
  margin: "",
  direct: [emptyCost()],
  unitsPerBatch: "",
});

const money = (n: number) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(n) ? n : 0);

const emptyContext = () =>
  localStorage.removeItem("pricingProfitCalculatorContext");

export default function Home() {
  const [type, setType] = useState<"product" | "service">("product");
  const [businessModel, setBusinessModel] = useState<"one" | "different">("one");
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [margin, setMargin] = useState("30");
  const [volume, setVolume] = useState("");
  const [batch, setBatch] = useState("1");

  const [direct, setDirect] = useState<Cost[]>([emptyCost()]);
  const [operating, setOperating] = useState<Cost[]>([emptyCost()]);

  const [productsServices, setProductsServices] = useState<
    ProductService[]
  >([emptyProductService()]);

  const monthlyBusinessCosts = operating.reduce(
    (total, item) => total + (+item.amount || 0),
    0
  );

  const totalMonthlyQuantity = calculateTotalMonthlyQuantity(
    productsServices.map((item) => ({
      name: item.name,
      monthlyQuantity: +item.monthlyQuantity || 0,
    }))
  );

  const calculatedVolume =
    businessModel === "different"
      ? totalMonthlyQuantity
      : +volume || 1;

  const result = useMemo(
    () =>
      calculatePricing({
        currentPrice: +price || 0,
        targetMargin: (+margin || 0) / 100,
        monthlyVolume: calculatedVolume,
        unitsPerBatch: +batch || 1,
        directCosts: direct.map((x) => +x.amount || 0),
        operatingCosts: operating.map((x) => +x.amount || 0),
      }),
    [
      price,
      margin,
      calculatedVolume,
      batch,
      direct,
      operating,
    ]
  );

  const differentBusinessCostPerJob =
    businessModel === "different"
      ? calculateOperatingCostPerJob(
          monthlyBusinessCosts,
          totalMonthlyQuantity
        )
      : 0;

  const context = () => ({
  type,
  name,
  businessModel,

  currentPrice: +price || 0,

  targetMargin: (+margin || 0) / 100,

  expectedMonthlySales:
    businessModel === "different"
      ? totalMonthlyQuantity
      : +volume || 0,

  unitsPerBatch: +batch || 1,

  directCosts: direct
    .filter((x) => x.name || x.amount)
    .map((x) => ({
      name: x.name,
      amount: +x.amount || 0,
    })),

  monthlyOperatingCosts: operating
    .filter((x) => x.name || x.amount)
    .map((x) => ({
      name: x.name,
      amount: +x.amount || 0,
    })),

  totalMonthlyBusinessCosts,

  productsServices:
    businessModel === "different"
      ? productsServices
          .filter((x) => x.name || x.monthlyQuantity)
          .map((x) => {
            const numbers = calculateMultipleProductNumbers(x);

            return {
              name: x.name,
              monthlyQuantity: numbers.monthlyQuantity,
              currentPrice: numbers.sellingPrice,
              directCostPerUnit: numbers.directCostPerUnit,
              targetMargin:
                Math.min(
                  Math.max(Number(x.margin) || 0, 0),
                  99
                ) / 100,
            };
          })
      : [],

  calculation: result,
});

  useEffect(() => {
    localStorage.setItem(
      "pricingProfitCalculatorContext",
      JSON.stringify(context())
    );
  }, [
    type,
    name,
    businessModel,
    price,
    margin,
    volume,
    batch,
    direct,
    operating,
    productsServices,
    result,
  ]);

  const askAI = () => {
    localStorage.setItem(
      "pricingProfitCalculatorContext",
      JSON.stringify(context())
    );

    window.location.href = "/targets";
  };

  const startOver = () => {
    emptyContext();
    window.location.reload();
  };

  const updateCost = (
    setter: React.Dispatch<React.SetStateAction<Cost[]>>,
    index: number,
    field: keyof Cost,
    value: string
  ) => {
    setter((previous) =>
      previous.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  const addCostRow = (
    setter: React.Dispatch<React.SetStateAction<Cost[]>>
  ) => {
    setter((previous) => [...previous, emptyCost()]);
  };

  const updateProductService = (
    index: number,
    field: keyof ProductService,
    value: string
  ) => {
    setProductsServices((previous) =>
      previous.map((item, i) =>
        i === index
          ? {
              ...item,
              [field]: value,
            }
          : item
      )
    );
  };

  const addProductService = () => {
    setProductsServices((previous) => [
      ...previous,
      emptyProductService(),
    ]);
  };

  const calculateMultipleProductNumbers = (item: ProductService) => {
  const monthlyQuantity = Math.max(Number(item.monthlyQuantity) || 0, 0);
  const sellingPrice = Math.max(Number(item.price) || 0, 0);

  const directCosts = item.direct.reduce(
    (total, cost) => total + (Number(cost.amount) || 0),
    0
  );

  const unitsCovered = Math.max(Number(item.unitsPerBatch) || 1, 1);

  const directCostPerUnit = directCosts / unitsCovered;

  const monthlyRevenue = sellingPrice * monthlyQuantity;

  return {
    monthlyQuantity,
    sellingPrice,
    directCosts,
    unitsCovered,
    directCostPerUnit,
    monthlyRevenue,
  };
};

const totalMultipleProductRevenue = productsServices.reduce(
  (total, item) =>
    total + calculateMultipleProductNumbers(item).monthlyRevenue,
  0
);

const totalMonthlyBusinessCosts = operating.reduce(
  (total, cost) => total + (Number(cost.amount) || 0),
  0
);

const updateProductDirectCost = (
  productIndex: number,
  costIndex: number,
  field: "name" | "amount",
  value: string
) => {
  setProductsServices((previous) =>
    previous.map((product, i) =>
      i === productIndex
        ? {
            ...product,
            direct: product.direct.map((cost, j) =>
              j === costIndex
                ? {
                    ...cost,
                    [field]: value,
                  }
                : cost
            ),
          }
        : product
    )
  );
};

const addProductDirectCost = (productIndex: number) => {
  setProductsServices((previous) =>
    previous.map((product, i) =>
      i === productIndex
        ? {
            ...product,
            direct: [...product.direct, emptyCost()],
          }
        : product
    )
  );
};

  return (
    <main className="page">
      <section className="hero">
        <div className="hero-top">
          <div>
            <p className="eyebrow">THE CHIOMA.ENI FRAMEWORK</p>

            <h1>
              Stop pricing with vibes.
              <br />
              Start pricing with numbers.
            </h1>
          </div>

          <button className="reset-button" onClick={startOver}>
            Start over
          </button>
        </div>

        <p className="sub">
          Enter your costs and selling price. We&apos;ll show you your real
          cost, your profit, and what your numbers look like.
        </p>

       
      </section>


<details className="onboarding-dropdown">
  <summary className="onboarding-summary">
    <span>
      <strong>NEW HERE? START HERE</strong>
      <small>Learn how to use your Pricing for Profit Assistant.</small>
    </span>
    <span className="onboarding-arrow">⌄</span>
  </summary>

  <div className="onboarding-content">
    <h2>Let's put your business numbers to work.</h2>
    <p>
      I'll walk you through the calculator, explain what to enter,
      and show you how to understand your numbers.
    </p>

    <div className="welcome-steps">
      <span><strong>1.</strong> Enter your product or service details.</span>
      <span><strong>2.</strong> Add your direct costs and monthly business expenses.</span>
      <span><strong>3.</strong> Review your pricing and profit results.</span>
      <span><strong>4.</strong> Set your financial target.</span>
    </div>

    <h3>Watch the tutorial</h3>
    <div className="tutorial-video-frame">
      <iframe
        src="https://drive.google.com/file/d/1BI9yAjq2eNUAj3L0RdFn9uVVF0nVB4Y_/preview"
        title="How to use Pricing for Profit Assistant"
        allow="autoplay"
        allowFullScreen
      />
    </div>
  </div>
</details>

      <section className="card">
        <h2>Let&apos;s price it properly.</h2>

        <div className="toggle">
  <button
    className={businessModel === "one" ? "active" : ""}
    onClick={() => setBusinessModel("one")}
  >
    One product or service
  </button>

  <button
    className={businessModel === "different" ? "active" : ""}
    onClick={() => setBusinessModel("different")}
  >
    Different products or services
  </button>
</div>

               {businessModel === "one" ? (
          <>
            <label>
              What are you pricing?
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={
                  type === "product"
                    ? "e.g. Luxury wig"
                    : "e.g. Photography package"
                }
              />
            </label>

            <div className="grid">
              <label>
                Current selling price (₦)
                <input
                  type="number"
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="e.g. 100000"
                />
              </label>

              <label>
                Profit margin you want (%)
                <input
                  type="number"
                  min="0"
                  max="99"
                  value={margin}
                  onChange={(e) => setMargin(e.target.value)}
                  placeholder="e.g. 30"
                />

                <small className="field-help">
                  This is the part of your selling price you want to keep as
                  profit after costs.
                </small>
              </label>
            </div>

            <div className="grid">
              <label>
                How many can you realistically sell or do in one month?
                <input
                  type="number"
                  min="1"
                  value={volume}
                  onChange={(e) => setVolume(e.target.value)}
                  placeholder="e.g. 20"
                />

                <small className="field-help">
                  Use a number you can actually produce and deliver.
                </small>
              </label>

              <label>
                How many products/jobs are covered by these direct costs?
                <input
                  type="number"
                  min="1"
                  value={batch}
                  onChange={(e) => setBatch(e.target.value)}
                  placeholder="1"
                />

                <small className="field-help">
                  If the costs below are for 10 dresses, enter 10. If they are
                  for one product or job, enter 1.
                </small>
              </label>
            </div>

            <div className="section-heading">
              <h3>Direct costs</h3>
              <p className="hint">
                Add the costs directly involved in making this product or delivering this service.
              </p>
            </div>

            {direct.map((cost, index) => (
              <div className="cost-row" key={index}>
                <input
                  value={cost.name}
                  onChange={(e) =>
                    updateCost(setDirect, index, "name", e.target.value)
                  }
                  placeholder="Cost item (e.g. Materials)"
                />

                <input
                  type="number"
                  min="0"
                  value={cost.amount}
                  onChange={(e) =>
                    updateCost(setDirect, index, "amount", e.target.value)
                  }
                  placeholder="₦ amount"
                />
              </div>
            ))}

            <button
              className="add-row"
              onClick={() =>
                setDirect((previous) => [...previous, emptyCost()])
              }
            >
              + Add another cost
            </button>
          </>
        ) : (

          <>
            <div className="section-heading">
              <h3>Your products/services</h3>

              <p className="hint">
                Add the different things you expect to sell or do each month.
              </p>
            </div>

{productsServices.map((item, index) => (
  <div className="cost-row" key={index}>
    <input
      value={item.name}
      onChange={(e) =>
        updateProductService(index, "name", e.target.value)
      }
      placeholder="Product/service name"
    />

    <input
      type="number"
      min="0"
      value={item.monthlyQuantity}
      onChange={(e) =>
        updateProductService(
          index,
          "monthlyQuantity",
          e.target.value
        )
      }
      placeholder="Expected monthly quantity"
    />
  </div>
))}

            <button
              className="add-row"
              onClick={addProductService}
            >
              + Add another product/service
            </button>
            <div className="imported-box">
  <div>
    <span>Total expected jobs/sales per month</span>

    <strong>
      {totalMonthlyQuantity}
    </strong>
  </div>
</div>

            {businessModel === "different" && (
  <>
    <div className="section-heading">
      <h3>Price each product or service</h3>

      <p className="hint">
        Now enter the price, profit margin, and direct costs for each one.
      </p>
    </div>

    {productsServices.map((item, index) => (
      <div className="product-card" key={index}>
        <div className="section-heading">
          <h3>
            {item.name || `Product/service ${index + 1}`}
          </h3>

          <p className="hint">
            Expected monthly quantity:{" "}
            <strong>{item.monthlyQuantity || 0}</strong>
          </p>
        </div>

        <div className="grid">
          <label>
            Selling price (₦)
            <input
              type="number"
              min="0"
              value={item.price}
              onChange={(e) =>
                updateProductService(
                  index,
                  "price",
                  e.target.value
                )
              }
              placeholder="e.g. 5000"
            />
          </label>

          <label>
            Profit margin you want (%)
            <input
              type="number"
              min="0"
              max="99"
              value={item.margin}
              onChange={(e) =>
                updateProductService(
                  index,
                  "margin",
                  e.target.value
                )
              }
              placeholder="e.g. 30"
            />
          </label>
        </div>

        <div className="section-heading">
          <h3>Direct costs</h3>

          <p className="hint">
            Costs directly connected to this product or service.
          </p>
        </div>

        {item.direct.map((cost, costIndex) => (
          <div className="cost-row" key={costIndex}>
            <input
              value={cost.name}
              onChange={(e) =>
                updateProductDirectCost(
                  index,
                  costIndex,
                  "name",
                  e.target.value
                )
              }
              placeholder="Cost item"
            />

            <input
              type="number"
              min="0"
              value={cost.amount}
              onChange={(e) =>
                updateProductDirectCost(
                  index,
                  costIndex,
                  "amount",
                  e.target.value
                )
              }
              placeholder="₦ amount"
            />
          </div>
        ))}

        <button
          className="add-row"
          onClick={() => addProductDirectCost(index)}
        >
          + Add another cost
        </button>

        <label>
          These costs cover how many units?
          <input
            type="number"
            min="1"
            value={item.unitsPerBatch}
            onChange={(e) =>
              updateProductService(
                index,
                "unitsPerBatch",
                e.target.value
              )
            }
            placeholder="e.g. 20"
          />

          <small className="field-help">
            Example: if ₦40,000 of ingredients makes 20 portions,
            enter 20.
          </small>
        </label>
      </div>
    ))}
  </>
)}

          </>
        )}

        <div className="section-heading">
          <h3>Monthly business costs</h3>

          <p className="hint">
            Costs of running the business generally — rent, salaries,
            electricity, fuel, marketing, software, owner pay, etc.
          </p>
        </div>

        {operating.map((c, i) => (
          <div className="cost-row" key={i}>
            <input
              value={c.name}
              onChange={(e) =>
                updateCost(setOperating, i, "name", e.target.value)
              }
              placeholder="Cost item"
            />

            <input
              type="number"
              min="0"
              value={c.amount}
              onChange={(e) =>
                updateCost(
                  setOperating,
                  i,
                  "amount",
                  e.target.value
                )
              }
              placeholder="₦ monthly amount"
            />
          </div>
        ))}

        <button
          className="add-row"
          onClick={() => addCostRow(setOperating)}
        >
          + Add another cost
        </button>

       <div className="results">
    <p className="eyebrow">YOUR NUMBERS</p>

  {businessModel === "different" && (
    <div className="recommend">
      <span>Total monthly business costs</span>

      <strong>
        {money(totalMonthlyBusinessCosts)}
      </strong>

      <small>
        This is the total cost of running the business each month.
      </small>
    </div>
  )}

  {businessModel === "different" ? (
    <>
      <div className="section-heading">
        <h3>Your product/service breakdown</h3>

        <p className="hint">
          Shared business costs are allocated based on each
          product or service's share of total monthly revenue.
        </p>
      </div>

      {productsServices.map((item, index) => {
        const numbers = calculateMultipleProductNumbers(item);

        const revenueShare =
          totalMultipleProductRevenue > 0
            ? numbers.monthlyRevenue / totalMultipleProductRevenue
            : 0;

        const allocatedBusinessCost =
          totalMonthlyBusinessCosts * revenueShare;

        const businessCostPerUnit =
          numbers.monthlyQuantity > 0
            ? allocatedBusinessCost / numbers.monthlyQuantity
            : 0;

        const totalCost =
          numbers.directCostPerUnit + businessCostPerUnit;

        const profit =
          numbers.sellingPrice - totalCost;

        const margin =
          numbers.sellingPrice > 0
            ? profit / numbers.sellingPrice
            : 0;

        const targetMargin =
          Math.min(
            Math.max(Number(item.margin) || 0, 0),
            99
          ) / 100;

        const recommendedPrice =
          totalCost / Math.max(1 - targetMargin, 0.0001);

        const recommendedProfit =
          recommendedPrice - totalCost;

        return (
          <div className="product-card" key={index}>
            <div className="section-heading">
              <h3>
                {item.name || `Product/service ${index + 1}`}
              </h3>

              <p className="hint">
                Expected monthly quantity:{" "}
                <strong>
                  {numbers.monthlyQuantity}
                </strong>
              </p>
            </div>

            <div className="line">
              <span>Selling price</span>
              <strong>
                {money(numbers.sellingPrice)}
              </strong>
            </div>

            <div className="line">
              <span>Direct cost per unit</span>
              <strong>
                {money(numbers.directCostPerUnit)}
              </strong>
            </div>

            <div className="line">
              <span>Business cost per unit</span>
              <strong>
                {money(businessCostPerUnit)}
              </strong>
            </div>

            <div className="line total">
              <span>Total cost per unit</span>
              <strong>
                {money(totalCost)}
              </strong>
            </div>

            <div className="line">
              <span>Profit per unit</span>
              <strong>
                {money(profit)}
              </strong>
            </div>

            <div className="line">
              <span>Profit margin</span>
              <strong>
                {(margin * 100).toFixed(1)}%
              </strong>
            </div>

            <div className="recommend">
              <span>Recommended price</span>

              <strong>
                {money(recommendedPrice)}
              </strong>

              <small>
                At a {Number(item.margin) || 0}% profit margin
              </small>
            </div>

            <div className="line">
              <span>Profit per sale at recommended price</span>
              <strong>
                {money(recommendedProfit)}
              </strong>
            </div>
          </div>
        );
      })}
    </>
  ) : (
    <>
      <div className="line">
        <span>Direct cost per sale</span>
        <strong>
          {money(result.directCostPerUnit)}
        </strong>
      </div>

      <div className="line">
        <span>Business cost per sale</span>
        <strong>
          {money(result.allocatedOperatingCost)}
        </strong>
      </div>

      <div className="line total">
        <span>Total cost per sale</span>
        <strong>
          {money(result.totalCost)}
        </strong>
      </div>

      {+price > 0 && (
        <>
          <div className="line">
            <span>Profit per sale</span>
            <strong>
              {money(result.currentProfit)}
            </strong>
          </div>

          <div className="line">
            <span>Profit margin</span>
            <strong>
              {(result.currentMargin * 100).toFixed(1)}%
            </strong>
          </div>
        </>
      )}

      <div className="recommend">
        <span>Recommended price</span>

        <strong>
          {money(result.recommendedPrice)}
        </strong>

        <small>
          At a {+margin || 0}% profit margin
        </small>
      </div>

      <div className="line">
        <span>Profit per sale at recommended price</span>
        <strong>
          {money(result.recommendedProfit)}
        </strong>
      </div>
    </>
  )}
</div>

       <div className="explanation">
  <h3>What this means</h3>

  <p>{result.message}</p>

  {businessModel === "different" &&
    totalMonthlyQuantity > 0 && (
      <p>
        You expect to do{" "}
        <strong>
          {totalMonthlyQuantity} sales/jobs
        </strong>{" "}
        in total each month. Your monthly business costs are
        spread across those sales/jobs.
      </p>
    )}
</div>

<footer>
  © 2026 Pricing for Profit Assistant. All rights reserved.
</footer>

</section>

<div className="assistant-link">
  <a href="/targets">Set my target →</a>
</div>
</main>
);
}