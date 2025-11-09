export interface ProgressionExercise {
    id: string;
    name: string;
    unit: 'reps' | 'seconds';
  }
  
  export const muscleUpProgression: Record<number, ProgressionExercise> = {
    1: { id: 'pull-ups', name: 'Pull-ups', unit: 'reps' },
    2: { id: 'l-sit-pull-ups', name: 'L-sit pull ups', unit: 'reps' },
    3: { id: 'pull-up-hold', name: 'Pull up hold', unit: 'seconds' },
    4: { id: 'high-pull-ups', name: 'High pull ups', unit: 'reps' },
    5: { id: 'explosive-pull-ups', name: 'Explosive pull ups', unit: 'reps' },
    6: { id: 'l-sit-high-pull-ups', name: 'L-sit high pull ups', unit: 'reps' },
    7: { id: 'hanging-lat-pull-down', name: 'Hanging Lat pull down', unit: 'reps' },
    8: { id: 'hanging-knee-raises', name: 'Hanging Knee raises', unit: 'reps' },
    9: { id: 'hanging-high-knee-raises', name: 'Hanging High knee raises', unit: 'reps' },
    10: { id: 'hanging-l-sit-hold', name: 'Hanging L-sit hold', unit: 'seconds' },
    11: { id: 'hanging-leg-raises', name: 'Hanging leg raises', unit: 'reps' },
  };
  