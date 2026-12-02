import { describe, expect, it } from 'vitest';
import {
  canTargetAnyDepartment,
  canTargetRoles,
  isMemoVisibleTo,
} from './role-heirarchy.js';

describe('canTargetRoles', () => {
  it('allows targeting roles below the sender', () => {
    expect(canTargetRoles('hod', ['trainer', 'trainee'])).toBe(true);
  });

  it('rejects targeting the same or a higher role', () => {
    expect(canTargetRoles('hod', ['hod'])).toBe(false);
    expect(canTargetRoles('dean', ['principal'])).toBe(false);
  });

  it('rejects senders below hod', () => {
    expect(canTargetRoles('trainer', ['trainee'])).toBe(false);
  });

  it('rejects unknown roles', () => {
    expect(canTargetRoles('principal', ['janitor'])).toBe(false);
  });
});

describe('canTargetAnyDepartment', () => {
  it('is limited to deans and above', () => {
    expect(canTargetAnyDepartment('hod')).toBe(false);
    expect(canTargetAnyDepartment('dean')).toBe(true);
    expect(canTargetAnyDepartment('principal')).toBe(true);
    expect(canTargetAnyDepartment('admin')).toBe(true);
  });
});

describe('isMemoVisibleTo', () => {
  const ict = 'ict-dept';
  const eng = 'eng-dept';

  it('shows institution-wide role memos to every member with that role', () => {
    const memo = {
      targetScope: 'role',
      targetRoles: ['trainee'],
      targetDepartmentIds: [],
    };
    expect(isMemoVisibleTo(memo, 'trainee', [])).toBe(true);
    expect(isMemoVisibleTo(memo, 'trainer', [ict])).toBe(false);
  });

  it('requires a matching department when departments are targeted', () => {
    const memo = {
      targetScope: 'intersection',
      targetRoles: ['trainee'],
      targetDepartmentIds: [ict],
    };
    expect(isMemoVisibleTo(memo, 'trainee', [ict])).toBe(true);
    expect(isMemoVisibleTo(memo, 'trainee', [eng])).toBe(false);
    expect(isMemoVisibleTo(memo, 'trainee', [])).toBe(false);
    expect(isMemoVisibleTo(memo, 'trainer', [ict])).toBe(false);
  });

  it('matches members in any one of several departments', () => {
    const memo = {
      targetScope: 'intersection',
      targetRoles: ['trainer'],
      targetDepartmentIds: [ict, eng],
    };
    expect(isMemoVisibleTo(memo, 'trainer', [eng])).toBe(true);
  });

  it('shows "all" scoped memos to everyone', () => {
    const memo = {
      targetScope: 'all',
      targetRoles: [],
      targetDepartmentIds: [],
    };
    expect(isMemoVisibleTo(memo, 'trainee', [])).toBe(true);
  });
});
