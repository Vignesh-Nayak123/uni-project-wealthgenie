import './route-material.css';
import WorkspaceHeading from '../components/layout/WorkspaceHeading';
import React, { useEffect, useState } from 'react';
import {
  User,
  Mail,
  Calendar,
  ShieldCheck,
  Save,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  LogOut,
  Target,
  Calculator,
} from 'lucide-react';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../context/UserDataContext';

function formatDate(value) {
  if (!value) return 'Not available';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Not available';
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function initials(name, email) {
  const source = (name || email || 'WG').trim();
  return source
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export default function ProfilePage() {
  const { user, profile, profileError, updateProfile, signOut } = useAuth();
  const { goals, assessments } = useUserData();

  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    setDisplayName(profile?.displayName || '');
    setAvatarUrl(profile?.avatarUrl || '');
  }, [profile?.displayName, profile?.avatarUrl]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setSuccess('');

    if (displayName.trim().length < 1) {
      setFormError('Display name is required.');
      return;
    }

    setSaving(true);

    try {
      await updateProfile({
        displayName: displayName.trim(),
        avatarUrl: avatarUrl.trim() || null,
      });
      setSuccess('Profile updated.');
    } catch (error) {
      setFormError(error.message || 'Unable to update your profile.');
    } finally {
      setSaving(false);
    }
  };

  const email = profile?.email || user?.email || '';
  const name = profile?.displayName || email.split('@')[0] || 'WealthGenie user';

  return (
    <div className="wg-page wg-profile">
      <div>
        <WorkspaceHeading section="Account / Settings" title="Profile">
            Manage your profile details and see what you have saved.
          </WorkspaceHeading>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,.8fr)_minmax(0,1.4fr)] items-start gap-5">
        <Card className="wg-focal wg-route-jewel wg-account-record">
          <div className="flex flex-col items-start text-left xl:grid xl:grid-cols-[auto_minmax(0,1fr)] xl:items-start xl:gap-x-4 xl:gap-y-1">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt={name}
                className="w-16 h-16 rounded-md object-cover border border-slate-200 xl:row-span-3"
              />
            ) : (
              <div className="w-16 h-16 rounded-md bg-genie-900 text-white flex items-center justify-center text-xl font-bold xl:row-span-3">
                {initials(name, email)}
              </div>
            )}
            <h2 className="mt-3 break-words text-xl font-semibold text-navy-950 xl:mt-0 xl:min-w-0">{name}</h2>
            <p className="text-xs text-slate-500 break-all">{email}</p>
            <Badge variant="green" size="xs" className="mt-3 xl:mt-1 xl:justify-self-start">
              <ShieldCheck className="w-3 h-3" />
              <span>Signed in</span>
            </Badge>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 space-y-3 text-xs xl:pt-1 xl:space-y-0 xl:divide-y xl:divide-surface-line xl:[&>div]:py-2.5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                Member since
              </span>
              <span className="font-medium text-navy-900">
                {formatDate(profile?.createdAt || user?.created_at)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Target className="w-3.5 h-3.5" />
                Saved goals
              </span>
              <span className="font-medium text-navy-900">{goals.length}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-slate-500 flex items-center gap-1.5">
                <Calculator className="w-3.5 h-3.5" />
                Money check-ups
              </span>
              <span className="font-medium text-navy-900">
                {assessments.length}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={signOut}
            className="mt-5 w-full py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </Card>

        <Card className="wg-route-toolwell">
          <h2 className="text-xl font-semibold text-ink mb-1">
            Edit profile
          </h2>
          <p className="text-xs text-slate-500 mb-5">
            You can change your display name and profile picture here. Your
            email address stays the same.
          </p>

          {profileError && (
            <div className="mb-4 p-3 rounded-lg border border-amber-200 bg-amber-50 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="profileEmail" className="mb-1.5 block text-sm font-medium text-navy-900">
                Email address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="profileEmail"
                  type="email"
                  value={email}
                  readOnly
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-100 border border-slate-200 rounded-lg text-slate-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="profileDisplayName" className="mb-1.5 block text-sm font-medium text-navy-900">
                Display name
              </label>
              <input
                id="profileDisplayName"
                type="text"
                required
                maxLength={80}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                className="wg-field"
              />
            </div>

            <div>
              <label htmlFor="profileAvatarUrl" className="mb-1.5 block text-sm font-medium text-navy-900">
                Avatar URL (optional)
              </label>
              <input
                id="profileAvatarUrl"
                type="url"
                value={avatarUrl}
                onChange={(event) => setAvatarUrl(event.target.value)}
                placeholder="https://example.com/avatar.jpg"
                className="wg-field"
              />
            </div>

            {formError && (
              <div className="p-3 rounded-lg border border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {success && (
              <div className="p-3 rounded-lg border border-genie-200 bg-genie-50 text-xs text-genie-900 flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 bg-genie-600 hover:bg-genie-700 disabled:opacity-60 text-white rounded-lg text-xs font-semibold transition-colors inline-flex items-center gap-1.5"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{saving ? 'Saving...' : 'Save profile'}</span>
              </button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}
