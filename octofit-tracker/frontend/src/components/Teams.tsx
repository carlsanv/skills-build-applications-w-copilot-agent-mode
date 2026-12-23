import { CapabilityCard } from './CapabilityCard.js';

type TeamResponse = {
  teams: Array<{ name: string; members?: string[] }>;
};

export default function Teams() {
  return (
    <CapabilityCard<TeamResponse>
      title="Teams"
      description="Manage teams and members."
      endpoint="/api/teams"
      responseKey="teams"
      emptyText="No teams yet."
      renderItem={(team) => `${team.name}${team.members?.length ? ` (${team.members.length} members)` : ''}`}
    />
  );
}
