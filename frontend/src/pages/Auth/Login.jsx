import React, { useState } from 'react';
import AuthLayout from '../../components/layouts/AuthLayout';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import Input from '../../components/Inputs/Input';
import { validateEmail } from '../../utils/helper';
import { readReturnPath } from '../../utils/returnPath';
import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';
import { useDispatch } from 'react-redux';
import { setCredentials, fetchMyOrganizations } from '../../store/authSlice';
import {
  LuBriefcase,
  LuCheck,
  LuCode,
  LuCopy,
  LuCrown,
  LuLayers,
  LuLoaderCircle,
  LuLogIn,
  LuPalette,
  LuShieldCheck,
  LuSparkles,
  LuX,
} from 'react-icons/lu';

const DEMO_PASSWORD = 'Password123!';

const DEMO_ACCOUNTS = [
  {
    roleId: 'owner',
    name: 'Alex Morgan',
    roleTitle: 'Workspace Owner',
    email: 'owner@taskforge.dev',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950 dark:text-purple-200 dark:border-purple-800',
    description: 'Full admin authority, billing, team management & approval override',
    icon: LuCrown,
  },
  {
    roleId: 'pm',
    name: 'Taylor Swift',
    roleTitle: 'Project Manager',
    email: 'pm@taskforge.dev',
    badgeClass: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-200 dark:border-blue-800',
    description: 'Milestone planning, team allocation & task completion approval',
    icon: LuBriefcase,
  },
  {
    roleId: 'dev',
    name: 'Jordan Lee',
    roleTitle: 'Lead Backend Engineer',
    email: 'dev@taskforge.dev',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800',
    description: 'Architecture, PostgreSQL migrations & backend endpoints',
    icon: LuCode,
  },
  {
    roleId: 'designer',
    name: 'Morgan Chen',
    roleTitle: 'Product Designer',
    email: 'designer@taskforge.dev',
    badgeClass: 'bg-pink-50 text-pink-700 border-pink-200',
    description: 'UI/UX design systems, Figma wireframes & review submissions',
    icon: LuPalette,
  },
  {
    roleId: 'fullstack',
    name: 'Sam Rivera',
    roleTitle: 'Full-Stack Engineer',
    email: 'fullstack@taskforge.dev',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
    description: 'End-to-end features, mobile companion & offline sync protocol',
    icon: LuLayers,
  },
  {
    roleId: 'qa',
    name: 'Elena Rostova',
    roleTitle: 'QA & Site Reliability',
    email: 'qa@taskforge.dev',
    badgeClass: 'bg-teal-50 text-teal-700 border-teal-200',
    description: 'Automated regression test suites, CI pipelines & health probes',
    icon: LuShieldCheck,
  },
];

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDemoModal, setShowDemoModal] = useState(false);
  const [loadingDemoEmail, setLoadingDemoEmail] = useState(null);
  const [copiedPassword, setCopiedPassword] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const location = useLocation();

  const performLogin = async (targetEmail, targetPassword) => {
    setError('');
    try {
      const response = await axiosInstance.post(API_PATHS.AUTH.LOGIN, {
        email: targetEmail,
        password: targetPassword,
      });

      const { accessToken, user } = response.data;
      if (accessToken && user) {
        dispatch(setCredentials(response.data));
        await dispatch(fetchMyOrganizations());

        navigate(readReturnPath(location.search) ?? '/dashboard', { replace: true });
      }
    } catch (err) {
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter the password');
      return;
    }

    setIsSubmitting(true);
    try {
      await performLogin(email, password);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoAccount) => {
    setEmail(demoAccount.email);
    setPassword(DEMO_PASSWORD);
    setLoadingDemoEmail(demoAccount.email);
    try {
      await performLogin(demoAccount.email, DEMO_PASSWORD);
      setShowDemoModal(false);
    } finally {
      setLoadingDemoEmail(null);
    }
  };

  const handleCopyPassword = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(DEMO_PASSWORD);
    }
    setCopiedPassword(true);
    setTimeout(() => setCopiedPassword(false), 2000);
  };

  return (
    <AuthLayout>
      <div className="lg:w-[70%] h-3/4 md:h-full flex flex-col justify-center">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-xl font-semibold text-content">Welcome Back</h3>
            <p className="text-xs text-content-muted mt-[5px]">
              Please enter your details to log in
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowDemoModal(true)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-primary dark:text-blue-400 hover:text-blue-700 bg-blue-50 hover:bg-blue-100/80 dark:bg-blue-950 dark:hover:bg-blue-900 dark:hover:text-blue-300 px-2.5 py-1.5 rounded-lg border border-blue-200/60 dark:border-blue-800 transition-colors cursor-pointer"
            title="Open Demo Accounts Modal"
          >
            <LuSparkles className="w-3.5 h-3.5" />
            <span>Demo Accounts</span>
          </button>
        </div>

        <form onSubmit={handleLogin}>
          <Input
            value={email}
            onChange={({ target }) => setEmail(target.value)}
            label="Email Address"
            placeholder="john@example.com"
            type="text"
            disabled={isSubmitting}
          />

          <Input
            value={password}
            onChange={({ target }) => setPassword(target.value)}
            label="Password"
            placeholder=""
            type="password"
            disabled={isSubmitting}
          />

          <div className="text-right mt-1 mb-3">
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-primary dark:text-blue-400 underline"
            >
              Forgot Password?
            </Link>
          </div>

          {error && <p className="text-red-500 text-xs pb-2.5">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary flex items-center justify-center gap-2"
          >
            {isSubmitting ? (
              <>
                <LuLoaderCircle className="w-4 h-4 animate-spin" />
                <span>Logging in...</span>
              </>
            ) : (
              <span>Login</span>
            )}
          </button>

          <div className="flex items-center justify-between text-[13px] text-content mt-4">
            <p>
              Don't have an account?{' '}
              <Link className="font-medium text-primary dark:text-blue-400 underline" to={{ pathname: '/signup', search: location.search }}>
                SignUp
              </Link>
            </p>

            <button
              type="button"
              onClick={() => setShowDemoModal(true)}
              className="text-xs font-medium text-content-muted hover:text-primary underline cursor-pointer"
            >
              Try Demo Mode
            </button>
          </div>
        </form>
      </div>

      {/* Clean Demo Accounts Modal */}
      {showDemoModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4"
          onClick={() => !loadingDemoEmail && setShowDemoModal(false)}
        >
          <div
            className="bg-surface rounded-xl shadow-xl border border-border w-full max-w-lg p-5 relative max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between pb-3 border-b border-border shrink-0">
              <div>
                <h4 className="text-base font-semibold text-content">
                  Demo Accounts
                </h4>
                <p className="text-xs text-content-muted mt-0.5">
                  Select a pre-configured role to explore TaskForge instantly.
                </p>
              </div>
              <button
                type="button"
                onClick={() => !loadingDemoEmail && setShowDemoModal(false)}
                className="text-content-muted hover:text-content p-1 rounded-md hover:bg-surface-muted transition-colors"
                aria-label="Close modal"
              >
                <LuX className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 my-4 overflow-y-auto pr-1 flex-1">
              {DEMO_ACCOUNTS.map((acc) => {
                const Icon = acc.icon;
                const isLoggingInThis = loadingDemoEmail === acc.email;

                return (
                  <div
                    key={acc.roleId}
                    className="flex items-center justify-between gap-3 p-3 rounded-lg border border-border hover:border-blue-400 hover:bg-blue-50/20 dark:hover:bg-blue-950/40 transition-all"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div className="p-2 rounded-lg bg-surface-muted border border-border text-content shrink-0 mt-0.5">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-semibold text-content">
                            {acc.name}
                          </span>
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.2 rounded border ${acc.badgeClass}`}
                          >
                            {acc.roleTitle}
                          </span>
                        </div>
                        <p className="text-[11px] text-content-muted truncate mt-0.5">
                          {acc.description}
                        </p>
                        <span className="text-[11px] font-mono text-content-muted">
                          {acc.email}
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={loadingDemoEmail !== null}
                      onClick={() => handleDemoLogin(acc)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-white bg-primary hover:bg-blue-600 px-3 py-1.5 rounded-md shrink-0 transition-colors disabled:opacity-50 cursor-pointer shadow-xs"
                    >
                      {isLoggingInThis ? (
                        <>
                          <LuLoaderCircle className="w-3.5 h-3.5 animate-spin" />
                          <span>Signing in...</span>
                        </>
                      ) : (
                        <>
                          <LuLogIn className="w-3.5 h-3.5" />
                          <span>1-Click</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-border flex items-center justify-between text-xs text-content-muted shrink-0">
              <span>Password for all accounts:</span>
              <button
                type="button"
                onClick={handleCopyPassword}
                className="inline-flex items-center gap-1.5 text-xs font-mono font-medium text-content bg-surface-muted hover:bg-border px-2.5 py-1 rounded transition-colors cursor-pointer"
              >
                {copiedPassword ? (
                  <>
                    <LuCheck className="w-3 h-3 text-emerald-600" />
                    <span className="text-emerald-700 dark:text-emerald-300 font-sans">Copied!</span>
                  </>
                ) : (
                  <>
                    <LuCopy className="w-3 h-3 text-content-muted" />
                    <span>Password123!</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </AuthLayout>
  );
};

export default Login;
