export type TargetPlan = {
  targetType: "profit" | "revenue";
  targetAmount: number;
  periodMonths: number;
  sellingPrice: number;
  totalCostPerUnit: number;
  profitPerUnit: number;
  monthlyCapacity: number;
  requiredTotalSales: number;
  monthlySales: number;
  weeklySales: number;
  dailySales: number;
  capacityGap: number;
  currentCapacityResult: number;
  requiredUnitResult: number;
  requiredPriceAtCapacity: number;
  extraMonthlySalesNeeded: number;
  note: string;
};

export function calculateTarget(input: {
  targetType: "profit" | "revenue";
  targetAmount: number;
  periodMonths: number;
  sellingPrice: number;
  totalCostPerUnit: number;
  monthlyCapacity: number;
}): TargetPlan {
  const months = Math.max(input.periodMonths || 1, 1);
  const price = Math.max(input.sellingPrice || 0, 0);
  const cost = Math.max(input.totalCostPerUnit || 0, 0);
  const capacity = Math.max(input.monthlyCapacity || 0, 0);
  const target = Math.max(input.targetAmount || 0, 0);
  const profitPerUnit = price - cost;

  const requiredTotalSales = input.targetType === "revenue"
    ? (price > 0 ? Math.ceil(target / price) : Infinity)
    : (profitPerUnit > 0 ? Math.ceil(target / profitPerUnit) : Infinity);

  const monthlySales = Number.isFinite(requiredTotalSales) ? Math.ceil(requiredTotalSales / months) : Infinity;
  const weeklySales = Number.isFinite(monthlySales) ? Math.ceil(monthlySales / 4) : Infinity;
  const dailySales = Number.isFinite(monthlySales) ? Math.ceil(monthlySales / 30) : Infinity;
  const capacityGap = Number.isFinite(monthlySales) ? Math.max(monthlySales - capacity, 0) : Infinity;

  const currentCapacityResult = input.targetType === "revenue"
    ? price * capacity * months
    : profitPerUnit * capacity * months;

  // What each sale would need to generate if the user keeps the same monthly capacity.
  const requiredUnitResult = capacity > 0 ? target / (capacity * months) : Infinity;
  const requiredPriceAtCapacity = input.targetType === "revenue"
    ? requiredUnitResult
    : cost + requiredUnitResult;

  let note = "Set a realistic monthly capacity. This is the number of sales you believe you can actually produce and deliver each month.";
  if (input.targetType === "profit" && profitPerUnit <= 0) {
    note = "At your current price, you are not making a positive profit per sale. Fix the price or cost first before setting a positive profit target.";
  } else if (capacity <= 0) {
    note = "Enter your realistic monthly capacity so we can show you what your target will require.";
  } else if (monthlySales > capacity) {
    note = `You need about ${monthlySales} sales a month, but your current capacity is ${capacity}. To keep this capacity, you need to change the amount you make from each sale or change the timeline.`;
  } else {
    note = `You need about ${monthlySales} sales a month, and your current capacity is ${capacity}. The numbers fit your capacity, but you still need enough customers to make those sales.`;
  }

  return {
    targetType: input.targetType,
    targetAmount: target,
    periodMonths: months,
    sellingPrice: price,
    totalCostPerUnit: cost,
    profitPerUnit,
    monthlyCapacity: capacity,
    requiredTotalSales,
    monthlySales,
    weeklySales,
    dailySales,
    capacityGap,
    currentCapacityResult,
    requiredUnitResult,
    requiredPriceAtCapacity,
    extraMonthlySalesNeeded: capacityGap,
    note,
  };
}
