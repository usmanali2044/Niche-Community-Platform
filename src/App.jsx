import './App.css'
import { useState } from 'react'
import { Routes, Route, Navigate, Link } from 'react-router-dom'

import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import EmailVerificationPage from './pages/EmailVerificationPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'
import InviteCodePage from './pages/InviteCodePage'
import ProfileOnboardingPage from './pages/ProfileOnboardingPage'
import DashboardPage from './pages/DashboardPage'
import FeedPage from './pages/FeedPage'
import EventsPage from './pages/EventsPage'
import ModerationPage from './pages/ModerationPage'
import InviteManagementPage from './pages/InviteManagementPage'
import CreateCommunityPage from './pages/CreateCommunityPage'
import MembersPage from './pages/MembersPage'
import SavedPostsPage from './pages/SavedPostsPage'
import SuspendedPage from './pages/SuspendedPage'
import UpgradePage from './pages/UpgradePage'
import UpgradeSuccessPage from './pages/UpgradeSuccessPage'
import UpgradeCancelPage from './pages/UpgradeCancelPage'
import JoinCommunityPage from './pages/JoinCommunityPage'

const App = () => {
  const [menuOpen, setMenuOpen] = useState(false)

  const closeMenu = () => setMenuOpen(false)

  const menuItems = [
    { to: '/', label: 'Home' },
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/feed', label: 'Community Feed' },
    { to: '/events', label: 'Events & Meetups' },
    { to: '/saved', label: 'Saved Posts' },
    { to: '/create-community', label: 'Create Community' },
    { to: '/join-community', label: 'Join Community' },
    { to: '/upgrade', label: 'Upgrade to Premium' },
    { to: '/admin/moderation', label: 'Moderation' },
    { to: '/admin/members', label: 'Members' },
    { to: '/admin/invites', label: 'Invites' },
    { to: '/onboarding', label: 'Onboarding' },
    { to: '/suspended', label: 'Suspended' },
    { to: '/invite', label: 'Invite Code' },
    { to: '/login', label: 'Login' },
    { to: '/signup', label: 'Signup' },
  ]

  return (
    <div className="min-h-screen min-h-[100dvh] bg-cream">
      {/* Very minimal top bar */}
      <header className="w-full bg-white/80 border-b border-discord-border/30 px-4 py-2 flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-xs font-semibold tracking-wide text-discord-muted uppercase">
            CircleCore
          </span>
          <span className="text-[10px] text-discord-muted">
            Demo navigation for static preview
          </span>
        </div>
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          className="px-3 py-1.5 rounded-full border border-discord-border/50 text-xs font-medium text-discord-dark bg-white hover:bg-discord-border-light/30 hover:border-discord-border transition-colors cursor-pointer"
        >
          Menu
        </button>
      </header>

      {/* Overlay menu that pops up all pages */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm flex items-center justify-center"
          onClick={closeMenu}
        >
          <div
            className="w-full max-w-md mx-4 rounded-2xl bg-white shadow-xl border border-discord-border/40 p-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold tracking-wide text-discord-muted uppercase">
                Navigate
              </span>
              <button
                type="button"
                onClick={closeMenu}
                className="text-[11px] text-discord-muted hover:text-discord-dark cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2 max-h-[60vh] overflow-y-auto">
              {menuItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeMenu}
                  className="px-3 py-2 rounded-lg text-xs font-medium text-discord-dark bg-discord-border-light/20 hover:bg-discord-border-light/40 transition-colors cursor-pointer"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="min-h-[calc(100vh-2.5rem)]">
        <Routes>
          {/* Public */}
          <Route path='/' element={<HomePage />} />

          {/* Invite */}
          <Route path='/invite' element={<InviteCodePage />} />

          {/* Auth pages */}
          <Route path='/signup' element={<SignupPage />} />
          <Route path='/login' element={<LoginPage />} />
          <Route path='/verify-email' element={<EmailVerificationPage />} />
          <Route path='/forgot-password' element={<ForgotPasswordPage />} />
          <Route path='/reset-password/:token' element={<ResetPasswordPage />} />

          {/* Previously protected pages – now public for static deploy */}
          <Route path='/onboarding' element={<ProfileOnboardingPage />} />
          <Route path='/dashboard' element={<DashboardPage />} />
          <Route path='/feed' element={<FeedPage />} />
          <Route path='/events' element={<EventsPage />} />
          <Route path='/create-community' element={<CreateCommunityPage />} />
          <Route path='/saved' element={<SavedPostsPage />} />
          <Route path='/join-community' element={<JoinCommunityPage />} />
          <Route path='/upgrade' element={<UpgradePage />} />
          <Route path='/upgrade/success' element={<UpgradeSuccessPage />} />
          <Route path='/upgrade/cancel' element={<UpgradeCancelPage />} />
          <Route path='/admin/moderation' element={<ModerationPage />} />
          <Route path='/admin/invites' element={<InviteManagementPage />} />
          <Route path='/admin/members' element={<MembersPage />} />
          <Route path='/suspended' element={<SuspendedPage />} />

          {/* Catch-all */}
          <Route path='*' element={<Navigate to='/' replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
