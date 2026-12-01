export type Cost = {
  name: string;
  amount: string;
};

export type ProductService = {
  name: string;
  monthlyQuantity: number;
};

export function calculatePricing(input: {
  currentPrice: number;
  targetMargin: number;
  monthlyVolume: number;
  unitsPerBatch: number;
  directCosts: number[];
  operatingCosts: number[];
}) {
  const units = Math.max(input.unitsPerBatch, 1);
  const volume = Math.max(input.monthlyVolume, 1);

  const directBatchCost = input.directCosts.reduce((a, b) => a + b, 0);
  const directCostPerUnit = directBatchCost / units;

  const monthlyOperatingCosts = input.operatingCosts.reduce(
    (a, b) => a + b,
    0
  );

  const allocatedOperatingCost = monthlyOperatingCosts / volume;

  const totalCost = directCostPerUnit + allocatedOperatingCost;

  const recommendedPrice =
    totalCost / Math.max(1 - input.targetMargin, 0.0001);

  const currentProfit = input.currentPrice - totalCost;

  const currentMargin =
    input.currentPrice > 0 ? currentProfit / input.currentPrice : 0;

  const recommendedProfit = recommendedPrice - totalCost;

  let message =
    "Your numbers show what this product or service costs you and what you keep from each sale.";

  if (input.currentPrice > 0 && currentProfit < 0) {
    message =
      "Your current price is below your estimated total cost. Based on these numbers, you are losing money on each sale.";
  } else if (
    input.currentPrice > 0 &&
    currentMargin < input.targetMargin
  ) {
    message =
      "You are making a profit, but your current profit margin is below the margin you entered as your target.";
  } else if (
    input.currentPrice > 0 &&
    currentMargin >= input.targetMargin
  ) {
    message =
      "Your current price already meets or exceeds the profit margin you entered as your target.";
  }

  return {
    directBatchCost,
    directCostPerUnit,
    monthlyOperatingCosts,
    allocatedOperatingCost,
    totalCost,
    currentProfit,
    currentMargin,
    recommendedPrice,
    recommendedProfit,
    message,
  };
}

/*
  For businesses with different products or services.

  Example:

  Wedding: 2 jobs/month
  Corporate: 1 job/month
  Burial: 3 jobs/month
  Family: 4 jobs/month

  Total expected monthly jobs = 10

  Monthly business costs ÷ 10
  = business cost allocated to each job.
*/

export function calculateTotalMonthlyQuantity(
  items: ProductService[]
) {
  return items.reduce(
    (total, item) => total + Math.max(item.monthlyQuantity || 0, 0),
    0
  );
}

export function calculateOperatingCostPerJob(
  monthlyOperatingCosts: number,
  totalMonthlyQuantity: number
) {
  if (totalMonthlyQuantity <= 0) return 0;

  return monthlyOperatingCosts / totalMonthlyQuantity;
}

export function calculateProductServiceCost(input: {
  directCosts: number[];
  monthlyOperatingCosts: number;
  totalMonthlyQuantity: number;
  unitsPerBatch?: number;
}) {
  const units = Math.max(input.unitsPerBatch || 1, 1);

  const directBatchCost = input.directCosts.reduce(
    (total, cost) => total + cost,
    0
  );

  const directCostPerUnit = directBatchCost / units;

  const operatingCostPerJob = calculateOperatingCostPerJob(
    input.monthlyOperatingCosts,
    input.totalMonthlyQuantity
  );

  const totalCost = directCostPerUnit + operatingCostPerJob;

  return {
    directBatchCost,
    directCostPerUnit,
    operatingCostPerJob,
    totalCost,
  };
}