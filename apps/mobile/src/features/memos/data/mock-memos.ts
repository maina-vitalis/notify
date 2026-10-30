import type { Memo, WorkspaceStats } from "../types";

export const INITIAL_WORKSPACE_STATS: WorkspaceStats = {
  unreadCount: 12,
  needSignCount: 3,
  totalCount: 145,
};

export const INITIAL_MEMOS: Memo[] = [
  {
    id: "memo-1",
    title: "Revised Curriculum Guidelines for IT Studies Q3",
    excerpt:
      "Updated competency matrix and assessment rubrics for TVET technical streams. Requires formal...",
    priority: "critical",
    category: "Dept IT",
    author: {
      name: "Academic Board",
      initials: "AB",
      department: "Academics",
    },
    date: "Today, 09:42 AM",
    requiresSignature: true,
    isSigned: false,
    isUnread: true,
  },
  {
    id: "memo-2",
    title: "Campus Maintenance Schedule – North Wing",
    excerpt:
      "Scheduled electrical rewiring and equipment recalibration in laboratory blocks 3 and 4 during the...",
    priority: "routine",
    attachment: {
      name: "North_Wing_Schedule.pdf",
      size: "2.4 MB",
      type: "PDF",
    },
    author: {
      name: "Facilities Dept",
      initials: "FD",
      department: "Operations",
    },
    date: "Yesterday",
    requiresSignature: false,
    isSigned: false,
    isUnread: false,
  },
  {
    id: "memo-3",
    title: "Upcoming Staff Development Workshop Registration",
    excerpt:
      "Interactive sessions covering instructional design for dual-training apprenticeships and digital record...",
    priority: "routine",
    category: "Training",
    author: {
      name: "HR Office",
      initials: "HR",
      department: "Human Resources",
    },
    date: "Oct 14",
    requiresSignature: false,
    isSigned: false,
    isUnread: true,
  },
];

