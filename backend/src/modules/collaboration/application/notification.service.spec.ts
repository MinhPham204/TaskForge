import type { EntityManager } from 'typeorm';
import {
  OrganizationMembershipEntity,
  OrganizationMembershipState,
  UserPreferenceEntity,
} from '../../onboarding/persistence/typeorm/onboarding.entities';
import { ProjectMembershipEntity } from '../../projects/persistence/typeorm/project.entities';
import { NotificationEntity } from '../persistence/typeorm/collaboration.entities';
import { PostgresNotificationService } from './notification.service';
import { PostgresOrganizationPermissionService } from '../../onboarding/application/organization-permission.service';

describe('PostgresNotificationService', () => {
  it('does not create an inbox record when the recipient opts out of in-app notifications', async () => {
    const notificationCreate = jest.fn();
    const manager = {
      getRepository: jest.fn((entity) => {
        if (entity === OrganizationMembershipEntity) {
          return { findOneBy: jest.fn().mockResolvedValue({ userId: 'recipient-user' }) };
        }
        if (entity === UserPreferenceEntity) {
          return { findOneBy: jest.fn().mockResolvedValue({ inAppNotificationsEnabled: false }) };
        }
        if (entity === NotificationEntity) {
          return { create: notificationCreate, save: jest.fn() };
        }
        throw new Error('Unexpected repository');
      }),
    } as unknown as EntityManager;
    const transactions = { run: async (work: (transactionManager: EntityManager) => Promise<unknown>) => work(manager) } as never;
    const service = new PostgresNotificationService(transactions);

    await expect(
      service.createForRecipient('organization-id', {
        recipientUserId: 'recipient-user',
        typeCode: 'RISK_CREATED',
      }),
    ).resolves.toBeNull();

    expect(notificationCreate).not.toHaveBeenCalled();
  });

  it('does not expose a Task deep-link after the recipient loses Project visibility', async () => {
    jest.spyOn(PostgresOrganizationPermissionService.prototype, 'resolve').mockResolvedValue({ permissions: [], isOwner: false, role: {} as never });
    const membership = {
      id: 'membership-id',
      organizationId: 'organization-id',
      userId: 'recipient-user',
      roleId: 'member-role-id',
      state: OrganizationMembershipState.ACTIVE,
    } as OrganizationMembershipEntity;
    const notification = {
      id: 'notification-id',
      organizationId: membership.organizationId,
      recipientUserId: membership.userId,
      projectId: 'project-id',
      resourceType: 'TASK',
      resourceId: 'task-id',
    } as NotificationEntity;
    const manager = {
      getRepository: jest.fn((entity) => {
        if (entity === OrganizationMembershipEntity) {
          return { findOneBy: jest.fn().mockResolvedValue(membership) };
        }
        if (entity === NotificationEntity) {
          return { find: jest.fn().mockResolvedValue([notification]) };
        }
        if (entity === ProjectMembershipEntity) {
          return { findOneBy: jest.fn().mockResolvedValue(null) };
        }
        throw new Error('Unexpected repository');
      }),
    } as unknown as EntityManager;
    const service = new PostgresNotificationService({
      run: async (work: (transactionManager: EntityManager) => Promise<unknown>) =>
        work(manager),
    } as never);

    await expect(
      service.listInbox({
        organizationId: membership.organizationId,
        membershipId: membership.id,
      }),
    ).resolves.toEqual([
      expect.objectContaining({ id: notification.id, target: null }),
    ]);
  });

  it('deep-links an approval notification to the Task behind the request', async () => {
    jest.spyOn(PostgresOrganizationPermissionService.prototype, 'resolve').mockResolvedValue({ permissions: [], isOwner: false, role: {} as never });
    const manager = {
      getRepository: jest.fn((entity) => {
        if (entity === OrganizationMembershipEntity) {
          return { findOneBy: jest.fn().mockResolvedValue({ id: 'membership-id', organizationId: 'organization-id', userId: 'recipient-user' }) };
        }
        if (entity === NotificationEntity) {
          return {
            find: jest.fn().mockResolvedValue([
              { id: 'notification-id', organizationId: 'organization-id', projectId: 'project-id', resourceType: 'TASK_APPROVAL_REQUEST', resourceId: 'request-id' },
            ]),
          };
        }
        if (entity === ProjectMembershipEntity) {
          return { findOneBy: jest.fn().mockResolvedValue({ id: 'project-membership-id' }) };
        }
        throw new Error('Unexpected repository');
      }),
      query: jest.fn().mockResolvedValue([{ taskId: 'task-id' }]),
    };
    const service = new PostgresNotificationService({
      run: async (work: (transactionManager: EntityManager) => Promise<unknown>) =>
        work(manager as unknown as EntityManager),
    } as never);

    const [item] = await service.listInbox({ organizationId: 'organization-id', membershipId: 'membership-id' });

    expect(item.target).toEqual({ resourceType: 'TASK', resourceId: 'task-id', projectId: 'project-id' });
    expect(manager.query).toHaveBeenCalledWith(expect.any(String), ['organization-id', 'project-id', 'request-id']);
  });
});
