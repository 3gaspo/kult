/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserSettings } from "../types";
import { getLocalDateKey, parseContentDate } from "./contentDates";

/**
 * Calculates the number of days between a given ISO date (YYYY-MM-DD) and today.
 */
export function getDaysSinceAdded(addedDateStr: string, today = new Date()): number {
  const addedDate = parseContentDate(addedDateStr);
  if (!Number.isFinite(addedDate.getTime())) return 0;

  // Count civil days so changes to the clock do not affect the score.
  const added = Date.parse(`${getLocalDateKey(addedDate)}T00:00:00Z`);
  const current = Date.parse(`${getLocalDateKey(today)}T00:00:00Z`);
  return Math.max(0, (current - added) / (1000 * 60 * 60 * 24));
}

/**
 * Deterministic formula to calculate effective priority of content.
 */
export function calculateEffectivePriority(
  params: {
    priority?: number;
    pleasure?: number;
    length?: number;
    addedDate?: string;
  },
  weights: Pick<
    UserSettings,
    "priorityWeight" | "pleasureWeight" | "shortnessWeight" | "freshnessWeight" | "backlogWeight"
  >
): number {
  const p = params.priority !== undefined && !isNaN(params.priority) ? params.priority : 3;
  const pl = params.pleasure !== undefined && !isNaN(params.pleasure) ? params.pleasure : 3;
  const len = params.length !== undefined && !isNaN(params.length) ? params.length : 3;
  const addedDate = params.addedDate || getLocalDateKey();

  const priorityScore = p / 5;
  const pleasureScore = pl / 5;
  const shortnessScore = (6 - len) / 5;
  
  const daysSinceAdded = getDaysSinceAdded(addedDate);
  const freshnessScore = Math.max(0, 1 - daysSinceAdded / 30);
  const backlogScore = Math.min(1, daysSinceAdded / 180);

  const pw = weights.priorityWeight !== undefined && !isNaN(weights.priorityWeight) ? weights.priorityWeight : 0.40;
  const plw = weights.pleasureWeight !== undefined && !isNaN(weights.pleasureWeight) ? weights.pleasureWeight : 0.25;
  const sw = weights.shortnessWeight !== undefined && !isNaN(weights.shortnessWeight) ? weights.shortnessWeight : 0.20;
  const fw = weights.freshnessWeight !== undefined && !isNaN(weights.freshnessWeight) ? weights.freshnessWeight : 0.075;
  const bw = weights.backlogWeight !== undefined && !isNaN(weights.backlogWeight) ? weights.backlogWeight : 0.075;

  const totalWeight = pw + plw + sw + fw + bw;
  // If weights are 0, default to original weights to avoid dividing by zero or bad math
  const multiplier = totalWeight > 0 ? 1 : 0;

  const rawScore = 
    pw * priorityScore +
    plw * pleasureScore +
    sw * shortnessScore +
    fw * freshnessScore +
    bw * backlogScore;

  const result = 100 * rawScore;
  if (isNaN(result) || !isFinite(result)) return 0;
  
  // Round to one decimal
  return Math.round(result * 10) / 10;
}
