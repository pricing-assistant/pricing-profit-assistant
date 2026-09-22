export type Cost = { name: string; amount: string };

export function calculatePricing(input:{
  currentPrice:number;
  targetMargin:number;
  monthlyVolume:number;
  unitsPerBatch:number;
  directCosts:number[];
  operatingCosts:number[]
}) {
  const units = Math.max(input.unitsPerBatch, 1);
  const volume = Math.max(input.monthlyVolume, 1);
  const directBatchCost = input.directCosts.reduce((a,b)=>a+b,0);
  const directCostPerUnit = directBatchCost / units;
  const monthlyOperatingCosts = input.operatingCosts.reduce((a,b)=>a+b,0);
  const allocatedOperatingCost = monthlyOperatingCosts / volume;
  const totalCost = directCostPerUnit + allocatedOperatingCost;
  const recommendedPrice = totalCost / Math.max(1-input.targetMargin, 0.0001);
  const currentProfit = input.currentPrice-totalCost;
  const currentMargin = input.currentPrice>0 ? currentProfit/input.currentPrice : 0;
  const recommendedProfit = recommendedPrice-totalCost;
  let message = "Your price is one part of the picture. We still need to consider your target customer, positioning, value proposition, competitors and business goals.";
  if(input.currentPrice>0 && currentProfit<0) message="Wait first. Your current price is below your estimated total cost, so you are losing money at the unit level.";
  else if(input.currentPrice>0 && currentMargin<input.targetMargin) message="You are making a profit, but your current margin is below your target. You can improve the price, reduce costs, improve the value of the offer, or review the target.";
  else if(input.currentPrice>0 && currentMargin>=input.targetMargin) message="Your current price already meets or exceeds the target margin based on the numbers entered. Don't change the price just because a calculator can produce another number.";
  return {directBatchCost,directCostPerUnit,monthlyOperatingCosts,allocatedOperatingCost,totalCost,currentProfit,currentMargin,recommendedPrice,recommendedProfit,message};
}
