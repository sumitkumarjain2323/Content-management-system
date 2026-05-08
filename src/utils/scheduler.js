/**
 * Scheduler - Determines content scheduling status based on time
 */

import { SCHEDULING_STATUS } from './constants';

/**
 * Classify a content item's scheduling status
 * @param {Object} item - Content item with startTime and endTime
 * @param {Date} [now=new Date()] - Current time (injectable for testing)
 * @returns {'Scheduled'|'Active'|'Expired'} The scheduling status
 */
export function getSchedulingStatus(item, now = new Date()) {
  if (!item || !item.startTime || !item.endTime) {
    return SCHEDULING_STATUS.EXPIRED;
  }

  const start = new Date(item.startTime);
  const end = new Date(item.endTime);
  const currentTime = now instanceof Date ? now : new Date(now);

  // Check if dates are valid
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return SCHEDULING_STATUS.EXPIRED;
  }

  // Scheduled: current time is before start time
  if (currentTime < start) {
    return SCHEDULING_STATUS.SCHEDULED;
  }

  // Expired: current time is after end time
  if (currentTime > end) {
    return SCHEDULING_STATUS.EXPIRED;
  }

  // Active: current time is between start and end (inclusive)
  return SCHEDULING_STATUS.ACTIVE;
}

const scheduler = {
  getSchedulingStatus,
};

export default scheduler;
