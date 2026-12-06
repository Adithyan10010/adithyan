import { useEffect, useState, type FormEvent } from 'react';
import { signInWithPopup, signOut } from 'firebase/auth';
import {
  Award,
  Briefcase,
  Check,
  FolderPlus,
  KeyRound,
  Lock,
  LogOut,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { auth, googleAuthProvider } from '../lib/firebase';
import type {
  AchievementItem,
  CertificateItem,
  ProjectItem,
  TimelineItem,
} from '../data/portfolioData';

type AdminTab = 'projects' | 'certificates' | 'experiences' | 'achievements' | 'security';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  adminToken: string | null;
  onTokenChange: (token: string | null) => void;
  projects: ProjectItem[];
  certificates: CertificateItem[];
  experiences: TimelineItem[];
  achievements: AchievementItem[];
  onRefreshPortfolio: () => Promise<void>;
}

export function AdminPanelModal({
  isOpen,
  onClose,
  adminToken,
  onTokenChange,
  projects,
  certificates,
  experiences,
  achievements,
  onRefreshPortfolio,
}: AdminPanelModalProps) {
  const [authStatus, setAuthStatus] = useState<{
    loading: boolean;
    needsSetup: boolean;
    envConfigured: boolean;
  }>({ loading: true, needsSetup: false, envConfigured: false });

  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');
  const [submittingAuth, setSubmittingAuth] = useState(false);

  // Login / First-run setup form
  const [userIdInput, setUserIdInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');

  // Mutation feedback
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  // New Project Form
  const [projForm, setProjForm] = useState({
    title: '',
    subtitle: '',
    category: 'ml' as 'ml' | 'web' | 'edge',
    categoryLabel: 'Applied ML · Production System',
    summary: '',
    problem: '',
    approach: '',
    outcome: '',
    techStack: 'Python, TensorFlow, Computer Vision',
    githubUrl: 'https://github.com/Adithyan10010',
    paperUrl: '',
    visualType: 'marketing-ml' as ProjectItem['visualType'],
  });

  // New Certificate Form
  const [certForm, setCertForm] = useState({
    title: '',
    category: 'Certification',
    issuer: '',
    dateLabel: '',
    credentialId: '',
    description: '',
    fileUrl: '',
    fileType: 'pdf' as 'image' | 'pdf',
  });

  // New Internship / Experience Form
  const [expForm, setExpForm] = useState({
    period: '',
    role: '',
    organization: '',
    location: '',
    description: '',
    highlight: '',
    isFeatured: false,
  });

  // New Achievement / Publication Form
  const [achForm, setAchForm] = useState({
    title: '',
    category: 'Published Research Paper · IEEE Xplore',
    issuer: '',
    dateLabel: '',
    description: '',
    linkUrl: '',
    documentId: '',
    isPublication: true,
  });

  // Update credentials form
  const [newCreds, setNewCreds] = useState({
    userId: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    setAuthStatus((s) => ({ ...s, loading: true }));
    setAuthError('');
    setActionError('');
    setActionSuccess('');

    fetch('/api/admin/auth/status')
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        setAuthStatus({
          loading: false,
          needsSetup: Boolean(data.needsSetup),
          envConfigured: Boolean(data.envConfigured),
        });
      })
      .catch(() => {
        if (!active) return;
        setAuthStatus({ loading: false, needsSetup: false, envConfigured: false });
      });

    return () => {
      active = false;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClaimOrLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthSuccess('');

    if (authStatus.needsSetup) {
      if (userIdInput.trim().length < 3) {
        setAuthError('User ID must be at least 3 characters.');
        return;
      }
      if (passwordInput.length < 8) {
        setAuthError('Password must be at least 8 characters.');
        return;
      }
      if (passwordInput !== confirmPasswordInput) {
        setAuthError('Passwords do not match.');
        return;
      }
    }

    setSubmittingAuth(true);
    try {
      const endpoint = authStatus.needsSetup
        ? '/api/admin/auth/claim'
        : '/api/admin/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: userIdInput.trim(),
          password: passwordInput,
        }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      onTokenChange(data.token);
      setAuthStatus((s) => ({ ...s, needsSetup: false }));
      setPasswordInput('');
      setConfirmPasswordInput('');
    } catch {
      setAuthError('Unable to reach authentication service.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setSubmittingAuth(true);
    try {
      const cred = await signInWithPopup(auth, googleAuthProvider);
      const idToken = await cred.user.getIdToken();
      const verifyRes = await fetch('/api/admin/auth/verify', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
      });
      const data = (await verifyRes.json()) as { authenticated?: boolean; error?: string };
      if (!verifyRes.ok || !data.authenticated) {
        await signOut(auth).catch(() => {});
        setAuthError(data.error || 'This Google account is not authorized as admin.');
        return;
      }
      onTokenChange(idToken);
    } catch {
      setAuthError('Google sign-in was cancelled or failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleSignOut = async () => {
    onTokenChange(null);
    await signOut(auth).catch(() => {});
    setActionSuccess('');
    setActionError('');
  };

  const runAuthedRequest = async (
    url: string,
    method: 'POST' | 'DELETE',
    body?: unknown
  ) => {
    if (!adminToken) return false;
    setActionError('');
    setActionSuccess('');
    const res = await fetch(url, {
      method,
      headers: {
        Authorization: `Bearer ${adminToken}`,
        ...(body ? { 'Content-Type': 'application/json' } : {}),
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    const data = (await res.json()) as { error?: string; token?: string };
    if (res.status === 401) {
      onTokenChange(null);
      setAuthError('Session expired. Please sign in again.');
      return false;
    }
    if (!res.ok) {
      setActionError(data.error || 'Action failed.');
      return false;
    }
    if (data.token) {
      onTokenChange(data.token);
    }
    await onRefreshPortfolio();
    return true;
  };

  const handleCreateProject = async (e: FormEvent) => {
    e.preventDefault();
    setBusyId('create-project');
    try {
      const ok = await runAuthedRequest('/api/admin/projects', 'POST', projForm);
      if (ok) {
        setProjForm({
          title: '',
          subtitle: '',
          category: 'ml',
          categoryLabel: 'Applied ML · Production System',
          summary: '',
          problem: '',
          approach: '',
          outcome: '',
          techStack: 'Python, TensorFlow, Computer Vision',
          githubUrl: 'https://github.com/Adithyan10010',
          paperUrl: '',
          visualType: 'marketing-ml',
        });
        setActionSuccess('Project published to your live portfolio.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateCertificate = async (e: FormEvent) => {
    e.preventDefault();
    setBusyId('create-cert');
    try {
      const ok = await runAuthedRequest('/api/admin/certificates', 'POST', certForm);
      if (ok) {
        setCertForm({
          title: '',
          category: 'Certification',
          issuer: '',
          dateLabel: '',
          credentialId: '',
          description: '',
          fileUrl: '',
          fileType: 'pdf',
        });
        setActionSuccess('Certificate added to Verified Credentials.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateExperience = async (e: FormEvent) => {
    e.preventDefault();
    setBusyId('create-exp');
    try {
      const ok = await runAuthedRequest('/api/admin/experiences', 'POST', expForm);
      if (ok) {
        setExpForm({
          period: '',
          role: '',
          organization: '',
          location: '',
          description: '',
          highlight: '',
          isFeatured: false,
        });
        setActionSuccess('Experience / internship entry added.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateAchievement = async (e: FormEvent) => {
    e.preventDefault();
    setBusyId('create-ach');
    try {
      const ok = await runAuthedRequest('/api/admin/achievements', 'POST', achForm);
      if (ok) {
        setAchForm({
          title: '',
          category: 'Published Research Paper · IEEE Xplore',
          issuer: '',
          dateLabel: '',
          description: '',
          linkUrl: '',
          documentId: '',
          isPublication: true,
        });
        setActionSuccess('Achievement / publication added.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateCredentials = async (e: FormEvent) => {
    e.preventDefault();
    setActionError('');
    setActionSuccess('');
    if (newCreds.userId.trim().length < 3) {
      setActionError('New User ID must be at least 3 characters.');
      return;
    }
    if (newCreds.password.length < 8) {
      setActionError('New password must be at least 8 characters.');
      return;
    }
    if (newCreds.password !== newCreds.confirmPassword) {
      setActionError('Passwords do not match.');
      return;
    }
    setBusyId('update-creds');
    try {
      const ok = await runAuthedRequest('/api/admin/auth/update-credentials', 'POST', {
        userId: newCreds.userId.trim(),
        password: newCreds.password,
      });
      if (ok) {
        setNewCreds({ userId: '', password: '', confirmPassword: '' });
        setActionSuccess('Admin User ID and password updated.');
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (endpoint: string, dbId: number | undefined, label: string) => {
    if (!dbId) return;
    setBusyId(`del-${endpoint}-${dbId}`);
    try {
      const ok = await runAuthedRequest(`${endpoint}/${dbId}`, 'DELETE');
      if (ok) {
        setActionSuccess(`Removed ${label}.`);
      }
    } finally {
      setBusyId(null);
    }
  };

  const inputCls =
    'mt-1 w-full rounded-xl border border-black/15 bg-white px-3.5 py-2 text-sm text-[#0A0A0F] outline-none transition-colors focus:border-[#9E780E] dark:border-white/15 dark:bg-[#08090F] dark:text-white dark:focus:border-[#D4AF37]';
  const labelCls = 'block text-xs font-medium text-zinc-600 dark:text-zinc-400';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Portfolio Admin Panel"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="glass-card-gold relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl text-[#0A0A0F] dark:text-[#F5F5F7]"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-black/10 px-6 py-4 dark:border-white/10">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#D4AF37]/15 text-[#9E780E] dark:text-[#D4AF37]">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-[#9E780E] dark:text-[#D4AF37]">
                Executive Content Control
              </p>
              <h2 className="font-display text-lg font-bold tracking-tight">
                Portfolio Admin Studio
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {adminToken && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-lg border border-black/15 px-3 py-1.5 text-xs font-semibold text-zinc-700 transition-colors hover:border-rose-500/50 hover:text-rose-500 dark:border-white/15 dark:text-zinc-300"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span>Sign Out</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin panel"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/15 text-zinc-600 transition-colors hover:border-[#9E780E] hover:text-[#9E780E] dark:border-white/15 dark:text-zinc-300 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-6">
          {!adminToken ? (
            <div className="mx-auto max-w-md py-4">
              {authStatus.loading ? (
                <p className="py-12 text-center text-sm text-zinc-500 dark:text-zinc-400">
                  Checking admin access...
                </p>
              ) : (
                <div>
                  <div className="mb-6 text-center">
                    <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D4AF37]/30 bg-[#D4AF37]/10 text-[#9E780E] dark:text-[#D4AF37]">
                      <Lock className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 font-display text-xl font-bold">
                      {authStatus.needsSetup
                        ? 'Create Your Admin User ID & Password'
                        : 'Sign in to Admin Studio'}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                      {authStatus.needsSetup
                        ? 'Set your initial User ID and password below to secure portfolio editing. This one-time setup locks automatically once claimed.'
                        : 'Enter your Admin User ID and password, or authenticate with your owner Google account.'}
                    </p>
                  </div>

                  <form onSubmit={handleClaimOrLogin} className="space-y-4">
                    <div>
                      <label htmlFor="admin-user-id" className={labelCls}>
                        Admin User ID
                      </label>
                      <input
                        id="admin-user-id"
                        type="text"
                        required
                        autoComplete="username"
                        value={userIdInput}
                        onChange={(e) => setUserIdInput(e.target.value)}
                        placeholder="e.g. adithyan_admin"
                        className={inputCls}
                      />
                    </div>

                    <div>
                      <label htmlFor="admin-password" className={labelCls}>
                        Password
                      </label>
                      <input
                        id="admin-password"
                        type="password"
                        required
                        autoComplete={authStatus.needsSetup ? 'new-password' : 'current-password'}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder={
                          authStatus.needsSetup ? 'Minimum 8 characters' : 'Enter password'
                        }
                        className={inputCls}
                      />
                    </div>

                    {authStatus.needsSetup && (
                      <div>
                        <label htmlFor="admin-password-confirm" className={labelCls}>
                          Confirm Password
                        </label>
                        <input
                          id="admin-password-confirm"
                          type="password"
                          required
                          autoComplete="new-password"
                          value={confirmPasswordInput}
                          onChange={(e) => setConfirmPasswordInput(e.target.value)}
                          placeholder="Re-enter password"
                          className={inputCls}
                        />
                      </div>
                    )}

                    {authError && (
                      <p role="alert" className="text-xs font-medium text-rose-500">
                        {authError}
                      </p>
                    )}
                    {authSuccess && (
                      <p className="text-xs font-medium text-emerald-500">{authSuccess}</p>
                    )}

                    <button
                      type="submit"
                      disabled={submittingAuth}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0A0A0F] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                    >
                      <KeyRound className="h-4 w-4" />
                      <span>
                        {submittingAuth
                          ? 'Verifying...'
                          : authStatus.needsSetup
                          ? 'Claim Admin Access'
                          : 'Sign In'}
                      </span>
                    </button>
                  </form>

                  <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-wider text-zinc-500">
                    <span className="h-px flex-1 bg-black/10 dark:bg-white/10" />
                    <span>Or</span>
                    <span className="h-px flex-1 bg-black/10 dark:bg-white/10" />
                  </div>

                  <button
                    type="button"
                    disabled={submittingAuth}
                    onClick={handleGoogleSignIn}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-black/15 px-5 py-2.5 text-xs font-semibold transition-colors hover:border-[#9E780E] hover:text-[#9E780E] disabled:opacity-60 dark:border-white/15 dark:hover:border-[#D4AF37] dark:hover:text-[#D4AF37]"
                  >
                    <span>Sign in with Owner Google Account</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div>
              {/* Navigation Tabs */}
              <div className="mb-6 flex flex-wrap gap-1.5 border-b border-black/10 pb-4 dark:border-white/10">
                {[
                  { id: 'projects', label: 'Projects', icon: FolderPlus },
                  { id: 'certificates', label: 'Certificates', icon: Award },
                  { id: 'experiences', label: 'Internships & Roles', icon: Briefcase },
                  { id: 'achievements', label: 'Achievements & Papers', icon: Plus },
                  { id: 'security', label: 'User ID & Password', icon: KeyRound },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => {
                        setActiveTab(tab.id as AdminTab);
                        setActionError('');
                        setActionSuccess('');
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[#0A0A0F] text-white dark:bg-[#D4AF37] dark:text-[#07070A]'
                          : 'border border-black/10 text-zinc-600 hover:border-[#9E780E] dark:border-white/10 dark:text-zinc-300 dark:hover:border-[#D4AF37]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {actionError && (
                <div
                  role="alert"
                  className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-medium text-rose-500"
                >
                  {actionError}
                </div>
              )}
              {actionSuccess && (
                <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-medium text-emerald-500">
                  <Check className="h-4 w-4 shrink-0" />
                  <span>{actionSuccess}</span>
                </div>
              )}

              {/* TAB 1: PROJECTS */}
              {activeTab === 'projects' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <form onSubmit={handleCreateProject} className="space-y-3 lg:col-span-7">
                    <h3 className="font-display text-base font-bold">Add New Project</h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Title</label>
                        <input
                          required
                          value={projForm.title}
                          onChange={(e) => setProjForm((f) => ({ ...f, title: e.target.value }))}
                          placeholder="e.g. Smart Soil Telemetry"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Subtitle</label>
                        <input
                          required
                          value={projForm.subtitle}
                          onChange={(e) => setProjForm((f) => ({ ...f, subtitle: e.target.value }))}
                          placeholder="e.g. IoT + TinyML Pipeline"
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelCls}>Domain Category</label>
                        <select
                          value={projForm.category}
                          onChange={(e) =>
                            setProjForm((f) => ({
                              ...f,
                              category: e.target.value as 'ml' | 'web' | 'edge',
                            }))
                          }
                          className={inputCls}
                        >
                          <option value="ml">Machine Learning</option>
                          <option value="web">Web &amp; AI</option>
                          <option value="edge">Edge &amp; Hackathon</option>
                        </select>
                      </div>
                      <div>
                        <label className={labelCls}>Display Tag</label>
                        <input
                          required
                          value={projForm.categoryLabel}
                          onChange={(e) =>
                            setProjForm((f) => ({ ...f, categoryLabel: e.target.value }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Card Artwork</label>
                        <select
                          value={projForm.visualType}
                          onChange={(e) =>
                            setProjForm((f) => ({
                              ...f,
                              visualType: e.target.value as ProjectItem['visualType'],
                            }))
                          }
                          className={inputCls}
                        >
                          <option value="marketing-ml">ML Analytics</option>
                          <option value="landslide">Terrain / Vision</option>
                          <option value="plant-leaf">Crop / Agri AI</option>
                          <option value="swasthscribe">Edge Speech</option>
                          <option value="noteflow">Multimodal Web</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Summary</label>
                      <textarea
                        required
                        rows={2}
                        value={projForm.summary}
                        onChange={(e) => setProjForm((f) => ({ ...f, summary: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div>
                        <label className={labelCls}>Problem</label>
                        <textarea
                          required
                          rows={2}
                          value={projForm.problem}
                          onChange={(e) => setProjForm((f) => ({ ...f, problem: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Approach</label>
                        <textarea
                          required
                          rows={2}
                          value={projForm.approach}
                          onChange={(e) => setProjForm((f) => ({ ...f, approach: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Outcome</label>
                        <textarea
                          required
                          rows={2}
                          value={projForm.outcome}
                          onChange={(e) => setProjForm((f) => ({ ...f, outcome: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Tech Stack (comma-separated)</label>
                        <input
                          required
                          value={projForm.techStack}
                          onChange={(e) =>
                            setProjForm((f) => ({ ...f, techStack: e.target.value }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>GitHub URL</label>
                        <input
                          required
                          type="url"
                          value={projForm.githubUrl}
                          onChange={(e) =>
                            setProjForm((f) => ({ ...f, githubUrl: e.target.value }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>IEEE / Paper URL (optional)</label>
                      <input
                        type="url"
                        value={projForm.paperUrl}
                        onChange={(e) => setProjForm((f) => ({ ...f, paperUrl: e.target.value }))}
                        placeholder="https://ieeexplore.ieee.org/..."
                        className={inputCls}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={busyId === 'create-project'}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0A0A0F] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Publish Project</span>
                    </button>
                  </form>

                  <div className="space-y-3 lg:col-span-5">
                    <h3 className="font-display text-base font-bold">
                      Published Projects ({projects.length})
                    </h3>
                    <div className="max-h-[420px] space-y-2.5 overflow-y-auto pr-1">
                      {projects.map((p) => (
                        <div
                          key={p.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-black/10 p-3 text-xs dark:border-white/10"
                        >
                          <div>
                            <p className="font-semibold">{p.title}</p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                              {p.categoryLabel}
                            </p>
                          </div>
                          {p.dbId && (
                            <button
                              type="button"
                              onClick={() => handleDelete('/api/admin/projects', p.dbId, p.title)}
                              aria-label={`Delete ${p.title}`}
                              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: CERTIFICATES */}
              {activeTab === 'certificates' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <form onSubmit={handleCreateCertificate} className="space-y-3 lg:col-span-7">
                    <h3 className="font-display text-base font-bold">Add Certificate</h3>
                    <div>
                      <label className={labelCls}>Certificate Title</label>
                      <input
                        required
                        value={certForm.title}
                        onChange={(e) => setCertForm((f) => ({ ...f, title: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Category</label>
                        <input
                          required
                          value={certForm.category}
                          onChange={(e) => setCertForm((f) => ({ ...f, category: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Issuer</label>
                        <input
                          required
                          value={certForm.issuer}
                          onChange={(e) => setCertForm((f) => ({ ...f, issuer: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Issue Date</label>
                        <input
                          required
                          value={certForm.dateLabel}
                          onChange={(e) =>
                            setCertForm((f) => ({ ...f, dateLabel: e.target.value }))
                          }
                          placeholder="e.g. Nov 2026"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Credential ID (optional)</label>
                        <input
                          value={certForm.credentialId}
                          onChange={(e) =>
                            setCertForm((f) => ({ ...f, credentialId: e.target.value }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Document / Image URL (https:// or /assets/...)</label>
                        <input
                          required
                          value={certForm.fileUrl}
                          onChange={(e) => setCertForm((f) => ({ ...f, fileUrl: e.target.value }))}
                          placeholder="https://... or /assets/aistudio/..."
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Format</label>
                        <select
                          value={certForm.fileType}
                          onChange={(e) =>
                            setCertForm((f) => ({
                              ...f,
                              fileType: e.target.value as 'image' | 'pdf',
                            }))
                          }
                          className={inputCls}
                        >
                          <option value="pdf">PDF</option>
                          <option value="image">Image</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Description</label>
                      <textarea
                        required
                        rows={2}
                        value={certForm.description}
                        onChange={(e) =>
                          setCertForm((f) => ({ ...f, description: e.target.value }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={busyId === 'create-cert'}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0A0A0F] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Certificate</span>
                    </button>
                  </form>

                  <div className="space-y-3 lg:col-span-5">
                    <h3 className="font-display text-base font-bold">
                      Certificates ({certificates.length})
                    </h3>
                    <div className="max-h-[400px] space-y-2.5 overflow-y-auto pr-1">
                      {certificates.map((c) => (
                        <div
                          key={c.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-black/10 p-3 text-xs dark:border-white/10"
                        >
                          <div>
                            <p className="font-semibold">{c.title}</p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                              {c.issuer} · {c.date}
                            </p>
                          </div>
                          {c.dbId && (
                            <button
                              type="button"
                              onClick={() =>
                                handleDelete('/api/admin/certificates', c.dbId, c.title)
                              }
                              aria-label={`Delete ${c.title}`}
                              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: INTERNSHIPS & EXPERIENCE */}
              {activeTab === 'experiences' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <form onSubmit={handleCreateExperience} className="space-y-3 lg:col-span-7">
                    <h3 className="font-display text-base font-bold">
                      Add Internship or Leadership Role
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Role Title</label>
                        <input
                          required
                          value={expForm.role}
                          onChange={(e) => setExpForm((f) => ({ ...f, role: e.target.value }))}
                          placeholder="e.g. AI Research Intern"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Period</label>
                        <input
                          required
                          value={expForm.period}
                          onChange={(e) => setExpForm((f) => ({ ...f, period: e.target.value }))}
                          placeholder="e.g. Jan 2027 – May 2027"
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Organization</label>
                        <input
                          required
                          value={expForm.organization}
                          onChange={(e) =>
                            setExpForm((f) => ({ ...f, organization: e.target.value }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Location</label>
                        <input
                          required
                          value={expForm.location}
                          onChange={(e) => setExpForm((f) => ({ ...f, location: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Description</label>
                      <textarea
                        required
                        rows={3}
                        value={expForm.description}
                        onChange={(e) =>
                          setExpForm((f) => ({ ...f, description: e.target.value }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Key Outcome (optional)</label>
                      <input
                        value={expForm.highlight}
                        onChange={(e) => setExpForm((f) => ({ ...f, highlight: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={expForm.isFeatured}
                        onChange={(e) =>
                          setExpForm((f) => ({ ...f, isFeatured: e.target.checked }))
                        }
                        className="accent-[#D4AF37]"
                      />
                      <span>Highlight timeline marker in gold</span>
                    </label>
                    <button
                      type="submit"
                      disabled={busyId === 'create-exp'}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0A0A0F] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Experience</span>
                    </button>
                  </form>

                  <div className="space-y-3 lg:col-span-5">
                    <h3 className="font-display text-base font-bold">
                      Timeline ({experiences.length})
                    </h3>
                    <div className="max-h-[400px] space-y-2.5 overflow-y-auto pr-1">
                      {experiences.map((exp) => (
                        <div
                          key={exp.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-black/10 p-3 text-xs dark:border-white/10"
                        >
                          <div>
                            <p className="font-semibold">{exp.role}</p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                              {exp.organization} · {exp.period}
                            </p>
                          </div>
                          {exp.dbId && (
                            <button
                              type="button"
                              onClick={() =>
                                handleDelete('/api/admin/experiences', exp.dbId, exp.role)
                              }
                              aria-label={`Delete ${exp.role}`}
                              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: ACHIEVEMENTS & PUBLICATIONS */}
              {activeTab === 'achievements' && (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                  <form onSubmit={handleCreateAchievement} className="space-y-3 lg:col-span-7">
                    <h3 className="font-display text-base font-bold">
                      Add Publication or Achievement
                    </h3>
                    <div>
                      <label className={labelCls}>Title</label>
                      <input
                        required
                        value={achForm.title}
                        onChange={(e) => setAchForm((f) => ({ ...f, title: e.target.value }))}
                        className={inputCls}
                      />
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Category</label>
                        <input
                          required
                          value={achForm.category}
                          onChange={(e) => setAchForm((f) => ({ ...f, category: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Venue / Issuer</label>
                        <input
                          required
                          value={achForm.issuer}
                          onChange={(e) => setAchForm((f) => ({ ...f, issuer: e.target.value }))}
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className={labelCls}>Date / Year</label>
                        <input
                          required
                          value={achForm.dateLabel}
                          onChange={(e) =>
                            setAchForm((f) => ({ ...f, dateLabel: e.target.value }))
                          }
                          placeholder="e.g. Dec 2026"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Document / Reference ID (optional)</label>
                        <input
                          value={achForm.documentId}
                          onChange={(e) =>
                            setAchForm((f) => ({ ...f, documentId: e.target.value }))
                          }
                          className={inputCls}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelCls}>Publication / Proof URL (optional)</label>
                      <input
                        type="url"
                        value={achForm.linkUrl}
                        onChange={(e) => setAchForm((f) => ({ ...f, linkUrl: e.target.value }))}
                        placeholder="https://ieeexplore.ieee.org/..."
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Description</label>
                      <textarea
                        required
                        rows={2}
                        value={achForm.description}
                        onChange={(e) =>
                          setAchForm((f) => ({ ...f, description: e.target.value }))
                        }
                        className={inputCls}
                      />
                    </div>
                    <label className="flex items-center gap-2 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                      <input
                        type="checkbox"
                        checked={achForm.isPublication}
                        onChange={(e) =>
                          setAchForm((f) => ({ ...f, isPublication: e.target.checked }))
                        }
                        className="accent-[#D4AF37]"
                      />
                      <span>Classify as Peer-Reviewed Research Publication</span>
                    </label>
                    <button
                      type="submit"
                      disabled={busyId === 'create-ach'}
                      className="inline-flex items-center gap-2 rounded-xl bg-[#0A0A0F] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Record</span>
                    </button>
                  </form>

                  <div className="space-y-3 lg:col-span-5">
                    <h3 className="font-display text-base font-bold">
                      Publications &amp; Merit ({achievements.length})
                    </h3>
                    <div className="max-h-[400px] space-y-2.5 overflow-y-auto pr-1">
                      {achievements.map((a) => (
                        <div
                          key={a.id}
                          className="flex items-start justify-between gap-3 rounded-xl border border-black/10 p-3 text-xs dark:border-white/10"
                        >
                          <div>
                            <p className="font-semibold">{a.title}</p>
                            <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                              {a.issuer} · {a.date}
                            </p>
                          </div>
                          {a.dbId && (
                            <button
                              type="button"
                              onClick={() =>
                                handleDelete('/api/admin/achievements', a.dbId, a.title)
                              }
                              aria-label={`Delete ${a.title}`}
                              className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-500"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 5: USER ID & PASSWORD */}
              {activeTab === 'security' && (
                <div className="max-w-md">
                  <h3 className="font-display text-base font-bold">
                    Update Admin User ID &amp; Password
                  </h3>
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    {authStatus.envConfigured
                      ? 'Credentials are currently overridden by environment secrets.'
                      : 'Update your saved User ID and salted password hash.'}
                  </p>
                  {!authStatus.envConfigured && (
                    <form onSubmit={handleUpdateCredentials} className="mt-4 space-y-3">
                      <div>
                        <label className={labelCls}>New Admin User ID</label>
                        <input
                          required
                          value={newCreds.userId}
                          onChange={(e) =>
                            setNewCreds((c) => ({ ...c, userId: e.target.value }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>New Password</label>
                        <input
                          required
                          type="password"
                          value={newCreds.password}
                          onChange={(e) =>
                            setNewCreds((c) => ({ ...c, password: e.target.value }))
                          }
                          placeholder="Minimum 8 characters"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Confirm New Password</label>
                        <input
                          required
                          type="password"
                          value={newCreds.confirmPassword}
                          onChange={(e) =>
                            setNewCreds((c) => ({ ...c, confirmPassword: e.target.value }))
                          }
                          className={inputCls}
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={busyId === 'update-creds'}
                        className="inline-flex items-center gap-2 rounded-xl bg-[#0A0A0F] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-[#D4AF37] dark:text-[#07070A] dark:hover:bg-[#E7C86E]"
                      >
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>Save New Credentials</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
