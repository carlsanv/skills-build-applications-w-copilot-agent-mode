import { CapabilityCard } from './CapabilityCard.js';

type ActivityResponse = {
  activities: Array<{ type: string; minutes: number; points: number }>;
};

export default function Activities() {
  return (
    <CapabilityCard<ActivityResponse>
      title="Activities"
      description="Track student activity minutes and points."
      endpoint="/api/activities"
      responseKey="activities"
      emptyText="No activities yet."
      renderItem={(activity) => `${activity.type} - ${activity.minutes} minutes, ${activity.points} points`}
    />
  );
}
