import { REWARD_COST_STEP } from "./config";

/** 보상 가격은 1,000점 단위, 1,000 ~ 100,000점 (T63) */
export function isValidRewardCost(cost: number): boolean {
  return Number.isInteger(cost) && cost >= REWARD_COST_STEP && cost <= 100_000 && cost % REWARD_COST_STEP === 0;
}
