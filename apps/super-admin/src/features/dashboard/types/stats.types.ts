/** GET /admin/stats */
export interface ConsoleStats {
  institutions: {
    total: number;
    active: number;
    pending: number;
    suspended: number;
    closed: number;
  };
  users: number;
  pendingInvites: number;
}
