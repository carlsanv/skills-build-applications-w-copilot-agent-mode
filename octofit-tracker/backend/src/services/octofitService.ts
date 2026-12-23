import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(_input: unknown) {
  if (!_input || typeof _input !== 'object') {
    throw Object.assign(new Error('Activity fields are required'), { status: 400 });
  }

  const input = _input as Record<string, unknown>;
  const { userId, teamId, type, minutes } = input;
  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || typeof minutes !== 'number'
  ) {
    throw Object.assign(new Error('Valid userId, teamId, type, and minutes are required'), { status: 400 });
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw Object.assign(new Error('Invalid user or team ID'), { status: 400 });
  }

  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user || !team) {
    throw Object.assign(new Error('User or team not found'), { status: 404 });
  }

  const points = minutes;
  return Activity.create({
    user: user._id,
    team: team._id,
    type,
    minutes,
    points,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(_input: unknown) {
  if (!_input || typeof _input !== 'object') {
    throw Object.assign(new Error('Team name is required'), { status: 400 });
  }

  const input = _input as Record<string, unknown>;
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  if (!name) {
    throw Object.assign(new Error('Team name is required'), { status: 400 });
  }

  const mascot = typeof input.mascot === 'string' ? input.mascot : '';
  const members = Array.isArray(input.members)
    ? input.members.filter((member): member is string => typeof member === 'string' && mongoose.isValidObjectId(member))
    : [];

  if (!mascot) {
    throw Object.assign(new Error('Team mascot is required'), { status: 400 });
  }

  return Team.create({ name, mascot, members });
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
    { $lookup: { from: 'teams', localField: '_id', foreignField: '_id', as: 'team' } },
    { $unwind: '$team' },
    { $sort: { totalPoints: -1, 'team.name': 1 } },
  ]);

  return totals.map((entry, index) => ({
    teamName: entry.team.name,
    totalPoints: entry.totalPoints,
    rank: index + 1,
  }));
}

export async function suggestWorkouts(_userEmail: string) {
  const user = await User.findOne({ email: _userEmail }).lean();
  if (!user) {
    throw Object.assign(new Error('User not found'), { status: 404 });
  }

  const recent = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(1).lean();
  const activityType = recent[0]?.type?.toLowerCase();
  const focus = activityType === 'run' || activityType === 'cycle' || activityType === 'walk'
    ? 'endurance'
    : activityType === 'strength'
      ? 'strength'
      : user.fitnessGoal;

  const suggestions = await Workout.find({ focus }).limit(5).lean();
  return suggestions.map((workout) => ({
    ...workout,
    reason: activityType
      ? `Recent ${activityType} activity suggests this ${focus} workout`
      : `Matches your ${focus} fitness goal`,
  }));
}

export { User };
