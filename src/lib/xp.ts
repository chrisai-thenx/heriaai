export function calculateXPandLevel(userXP: number, thumb: 'up' | 'down') {
  const BASE_XP = 50;
  const THUMB_UP_BONUS = 1.1;
  const THUMB_DOWN_PENALTY = 0.9;
  const BASE_LEVEL_XP = 100;
  const GROWTH_RATE = 1.35;

  const xpGain = Math.floor(
    BASE_XP * (thumb === 'up' ? THUMB_UP_BONUS : THUMB_DOWN_PENALTY)
  );
  let totalXP = userXP + xpGain;

  let level = 1;
  let xpForNext = BASE_LEVEL_XP;
  let xpProgress = totalXP;

  while (xpProgress >= xpForNext) {
    xpProgress -= xpForNext;
    level++;
    xpForNext = Math.floor(BASE_LEVEL_XP * Math.pow(level, GROWTH_RATE));
  }

  return {
    xpGain,
    totalXP,
    level,
    xpProgress,
    xpToNext: xpForNext,
  };
}
