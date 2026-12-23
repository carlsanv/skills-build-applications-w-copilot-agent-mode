import { CapabilityCard } from './CapabilityCard.js';

type WorkoutResponse = {
  suggestions: Array<{ title: string; reason: string }>;
};

export default function Workouts() {
  const userEmail = 'mona@example.com';
  return (
    <CapabilityCard<WorkoutResponse>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      endpoint={`/api/workouts/suggestions/${encodeURIComponent(userEmail)}`}
      responseKey="suggestions"
      emptyText="No workout suggestions yet."
      renderItem={(suggestion) => `${suggestion.title}: ${suggestion.reason}`}
    />
  );
}
