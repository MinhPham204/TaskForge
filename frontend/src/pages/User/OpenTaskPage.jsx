import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { selectActiveOrganizationId, setActiveOrganization } from '../../store/authSlice.js';

/**
 * Landing route for task links in emails. A project only loads inside its own
 * workspace, so switch to that workspace before opening the task.
 */
const OpenTaskPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const organizationId = searchParams.get('organization');
  const projectId = searchParams.get('project');
  const taskId = searchParams.get('task');
  const organizations = useSelector((state) => state.auth.organizations);
  const activeOrganizationId = useSelector(selectActiveOrganizationId);
  const canOpen = Boolean(projectId && taskId) &&
    organizations.some((organization) => organization.organizationId === organizationId);

  useEffect(() => {
    if (!canOpen) return;
    if (activeOrganizationId !== organizationId) {
      dispatch(setActiveOrganization(organizationId));
      return;
    }
    navigate(`/projects/${encodeURIComponent(projectId)}?tab=tasks&task=${encodeURIComponent(taskId)}`, { replace: true });
  }, [canOpen, activeOrganizationId, organizationId, projectId, taskId, dispatch, navigate]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      {canOpen ? (
        <p className="text-content-muted">Opening task…</p>
      ) : (
        <section className="w-full max-w-md rounded-xl bg-surface border border-border p-8 text-center shadow-xl">
          <h1 className="text-2xl font-bold text-content">Unable to open this task</h1>
          <p className="mt-4 text-content-muted">
            The link is incomplete, or this account does not belong to its workspace.
          </p>
          <Link to="/" className="btn-primary mt-5 inline-block">Go to TaskForge</Link>
        </section>
      )}
    </main>
  );
};

export default OpenTaskPage;
