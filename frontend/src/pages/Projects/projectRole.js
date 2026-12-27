const LABELS = {
  PROJECT_MANAGER: 'Manager',
  CONTRIBUTOR: 'Contributor',
};

/** The signed-in user's role; organization-wide readers may not be members. */
export const projectRoleLabel = (role) => LABELS[role] ?? 'Not a member';
