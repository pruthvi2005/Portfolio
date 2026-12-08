import { useEffect, useState } from 'react';

export function getZonedParts(date, timeZone) {
  try {
    const dtf = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      weekday: 'short',
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
    });
    const parts = Object.fromEntries(dtf.formatToParts(date).map((p) => [p.type, p.value]));
    const hour = Number(parts.hour) % 24;
    const minute = Number(parts.minute);
    const second = Number(parts.second);
    const weekday = parts.weekday;
    return { hour, minute, second, weekday };
  } catch {
    return {
      hour: date.getHours(),
      minute: date.getMinutes(),
      second: date.getSeconds(),
      weekday: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][date.getDay()],
    };
  }
}

export function getTimeGreeting(hour) {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatTimeInZone(date, timeZone, withSeconds = false) {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour: 'numeric',
      minute: '2-digit',
      ...(withSeconds ? { second: '2-digit' } : {}),
      hour12: true,
    }).format(date);
  } catch {
    return date.toLocaleTimeString([], {
      hour: 'numeric',
      minute: '2-digit',
      ...(withSeconds ? { second: '2-digit' } : {}),
    });
  }
}

export function getTimezoneComparison(date, ownerTimeZone) {
  try {
    const visitorTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const getOffsetMinutes = (tz) => {
      const utcStr = date.toLocaleString('en-US', { timeZone: 'UTC' });
      const tzStr = date.toLocaleString('en-US', { timeZone: tz });
      return Math.round((new Date(tzStr) - new Date(utcStr)) / 60000);
    };
    const diff = getOffsetMinutes(ownerTimeZone) - getOffsetMinutes(visitorTz);
    if (Math.abs(diff) < 1) return 'Same as yours';
    const abs = Math.abs(diff);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    const label = m > 0 ? `${h}h ${m}m` : `${h}h`;
    return diff > 0 ? `${label} ahead of you` : `${label} behind you`;
  } catch {
    return 'Local time';
  }
}

export function formatCountdown(minutesUntil) {
  if (minutesUntil <= 1) return 'in under a minute';
  if (minutesUntil < 60) return `in ${minutesUntil}m`;
  const h = Math.floor(minutesUntil / 60);
  const m = minutesUntil % 60;
  if (m === 0) return `in ${h}h`;
  return `in about ${h}h ${m}m`;
}

export function formatHourLabel(hour) {
  const h = ((hour % 24) + 24) % 24;
  if (h === 0) return '12:00 AM';
  if (h === 12) return '12:00 PM';
  return h < 12 ? `${h}:00 AM` : `${h - 12}:00 PM`;
}

export function computeRealtimeSchedule(now, profile) {
  const tz = profile.timezone || 'Asia/Kolkata';
  const { hour, minute, second, weekday } = getZonedParts(now, tz);
  const isWeekend = weekday === 'Sat' || weekday === 'Sun';
  const blocks = isWeekend ? profile.schedule.weekend : profile.schedule.weekdays;
  const decimalHour = hour + minute / 60;

  const activeIndex = Math.max(
    0,
    blocks.findIndex((b) => decimalHour >= b.startHour && decimalHour < b.endHour)
  );
  const scheduledBlock = blocks[activeIndex] || blocks[0];
  const nextIndex = (activeIndex + 1) % blocks.length;
  const nextBlock = blocks[nextIndex] || blocks[0];

  let minutesUntilNext = Math.round((scheduledBlock.endHour - decimalHour) * 60);
  if (minutesUntilNext < 0) minutesUntilNext = 0;

  const override = profile.availabilityOverride;
  const isManualOverride = override && override.mode === 'manual';

  const currentBlock = isManualOverride
    ? {
        ...scheduledBlock,
        status: override.status || 'available',
        title: override.title || scheduledBlock.title,
        shortPill: override.shortPill || scheduledBlock.shortPill,
        replyHint: override.replyHint || scheduledBlock.replyHint,
        isManualOverride: true,
      }
    : { ...scheduledBlock, isManualOverride: false };

  return {
    now,
    hour,
    minute,
    second,
    weekday,
    isWeekend,
    greeting: getTimeGreeting(hour),
    clockShort: formatTimeInZone(now, tz, false),
    clockLive: formatTimeInZone(now, tz, true),
    tzDiffText: getTimezoneComparison(now, tz),
    blocks,
    activeIndex,
    scheduledBlock,
    currentBlock,
    nextBlock,
    nextStartsAt: formatHourLabel(nextBlock.startHour),
    countdownText: formatCountdown(minutesUntilNext),
    isManualOverride,
  };
}

export function useRealtimeSchedule(profile) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return computeRealtimeSchedule(now, profile);
}
