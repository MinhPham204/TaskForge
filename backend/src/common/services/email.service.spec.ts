import { buildTaskLink } from './email.service';

describe('buildTaskLink', () => {
  it('points at the frontend open-task route without doubling slashes', () => {
    expect(
      buildTaskLink('https://app.example.test/', {
        organizationId: 'org-1',
        projectId: 'project-1',
        taskId: 'task-1',
      }),
    ).toBe(
      'https://app.example.test/open-task?organization=org-1&project=project-1&task=task-1',
    );
  });
});
