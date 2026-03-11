import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Camera, Crown } from 'lucide-react';
import { HiSparkles, HiStar, HiNewspaper, HiUserGroup, HiBuildingOffice2, HiShieldCheck, HiShieldExclamation, HiCalendarDays, HiChevronRight, HiCodeBracket, HiHeart, HiTrophy, HiPencilSquare, HiXMark, HiCheck, HiBookmark, HiBolt } from 'react-icons/hi2';
import Button from '../components/Button';
import NotificationBell from '../components/NotificationBell';
import { useAuthStore } from '../stores/authStore';
import { useProfileStore } from '../stores/profileStore';
import { useFeedStore } from '../stores/feedStore';
import { useNotificationStore } from '../stores/notificationStore';
import useSocket from '../hooks/useSocket';

const DashboardPage = () => {
    const [mounted, setMounted] = useState(false);
    const [isEditingProfile, setIsEditingProfile] = useState(false);
    const [avatarUploading, setAvatarUploading] = useState(false);
    const [savingProfile, setSavingProfile] = useState(false);
    const [profileError, setProfileError] = useState('');
    const [draftAvatar, setDraftAvatar] = useState('');
    const [draftBio, setDraftBio] = useState('');
    const navigate = useNavigate();

    const { user, logout } = useAuthStore();
    const { profile, fetchProfile, updateProfile } = useProfileStore();
    const { uploadFile } = useFeedStore();
    const { addNotification } = useNotificationStore();
    const socket = useSocket(user?._id);

    useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);
    useEffect(() => { if (user?._id) fetchProfile(user._id); }, [user]);
    useEffect(() => { setDraftAvatar(profile?.avatar || ''); setDraftBio(profile?.bio || ''); }, [profile]);
    useEffect(() => {
        if (!socket) return;
        socket.on('new_notification', addNotification);
        return () => { socket.off('new_notification', addNotification); };
    }, [socket, addNotification]);

    const handleLogout = async () => { await logout(); navigate('/login'); };

    const handleAvatarFileChange = async (event) => {
        const file = event.target.files?.[0];
        if (!file) return;
        setProfileError(''); setAvatarUploading(true);
        try { const uploadedUrl = await uploadFile(file); setDraftAvatar(uploadedUrl); }
        catch (error) { setProfileError(error.message || 'Failed to upload avatar'); }
        finally { setAvatarUploading(false); event.target.value = ''; }
    };

    const handleSaveProfile = async () => {
        if (!user?._id) return;
        setProfileError(''); setSavingProfile(true);
        try { await updateProfile(user._id, { avatar: draftAvatar, bio: draftBio }); setIsEditingProfile(false); }
        catch (error) { setProfileError(error.message || 'Failed to update profile'); }
        finally { setSavingProfile(false); }
    };

    const handleCancelEdit = () => {
        setDraftAvatar(profile?.avatar || ''); setDraftBio(profile?.bio || '');
        setProfileError(''); setIsEditingProfile(false);
    };

    const initials = user?.name ? user.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2) : '?';
    const firstName = user?.name?.split(' ')[0] || 'there';

    const isAdminOrMod = ['admin', 'moderator'].includes(user?.role);
    const isPremium = ['premium', 'enterprise'].includes(profile?.tier || 'free');

    const quickActions = [
        { label: 'Community Feed', desc: 'See posts, share ideas & connect', icon: <HiNewspaper className="w-5 h-5" />, gradient: 'from-blurple to-indigo-500', path: '/feed' },
        { label: 'Events & Meetups', desc: 'Browse and RSVP to events', icon: <HiCalendarDays className="w-5 h-5" />, gradient: 'from-emerald-500 to-teal-500', path: '/events' },
        { label: 'Saved Posts', desc: 'View your bookmarked posts', icon: <HiBookmark className="w-5 h-5" />, gradient: 'from-amber-500 to-yellow-500', path: '/saved' },
        { label: 'Create Community', desc: 'Start your own workspace', icon: <HiBuildingOffice2 className="w-5 h-5" />, gradient: 'from-violet-500 to-purple-600', path: '/create-community' },
        { label: 'Join Community', desc: 'Join with an invite code', icon: <HiUserGroup className="w-5 h-5" />, gradient: 'from-sky-500 to-cyan-500', path: '/join-community' },
        ...(isAdminOrMod ? [
            { label: 'Moderation', desc: 'Review flagged content', icon: <HiShieldExclamation className="w-5 h-5" />, gradient: 'from-rose-500 to-red-500', path: '/admin/moderation' },
        ] : []),
        ...(user?.role === 'admin' ? [
            { label: 'Manage Invites', desc: 'Send invites & manage access', icon: <HiUserGroup className="w-5 h-5" />, gradient: 'from-amber-500 to-orange-500', path: '/admin/invites' },
            { label: 'Member Directory', desc: 'View & manage member roles', icon: <HiShieldCheck className="w-5 h-5" />, gradient: 'from-cyan-500 to-blue-500', path: '/admin/members' },
        ] : []),
        ...(!isPremium ? [
            { label: 'Upgrade to Premium', desc: 'Unlock premium channels & perks', icon: <HiBolt className="w-5 h-5" />, gradient: 'from-amber-400 to-yellow-500', path: '/upgrade' },
        ] : []),
    ];

    const stats = [
        { label: 'Reputation', value: profile?.reputation ?? 0, icon: <HiTrophy className="w-4 h-4" />, color: 'text-amber-400' },
        { label: 'Skills', value: profile?.skills?.length ?? 0, icon: <HiCodeBracket className="w-4 h-4" />, color: 'text-blurple' },
        { label: 'Interests', value: profile?.interests?.length ?? 0, icon: <HiHeart className="w-4 h-4" />, color: 'text-rose-400' },
    ];

    return (
        <div className="min-h-screen min-h-[100dvh] bg-discord-darkest relative overflow-hidden flex flex-col">
            {/* ── Ambient background orbs ── */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-32 -left-28 w-96 h-96 rounded-full bg-blurple/[0.07] blur-[120px]" />
                <div className="absolute top-[40%] -right-24 w-72 h-72 rounded-full bg-indigo-600/[0.05] blur-[100px]" />
                <div className="absolute bottom-[10%] left-[30%] w-64 h-64 rounded-full bg-violet-600/[0.04] blur-[90px]" />
            </div>

            {/* ── Header ── */}
            <header className={`sticky top-0 z-30 bg-discord-darkest/80 backdrop-blur-xl border-b border-discord-border/30
                flex items-center justify-between px-4 sm:px-8 py-3.5
                transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'}`}>
                <Link to="/dashboard" className="flex items-center gap-2.5 shrink-0">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blurple to-indigo-600 flex items-center justify-center shadow-lg shadow-blurple/25">
                        <HiSparkles className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-sm font-bold tracking-tight text-white">CircleCore</span>
                </Link>
                <div className="flex items-center gap-2">
                    <NotificationBell />
                    <Button variant="ghost" size="sm" onClick={() => navigate('/feed')}>
                        <HiNewspaper className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline ml-1">Feed</span>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleLogout} icon={<LogOut className="w-3.5 h-3.5" strokeWidth={2} />}>
                        <span className="hidden sm:inline">Log Out</span>
                    </Button>
                </div>
            </header>

            {/* ── Body ── */}
            <main className="relative z-10 flex-1 w-full max-w-[700px] mx-auto px-4 sm:px-6 py-6 sm:py-8">

                {/* ── Hero Banner ── */}
                <div className={`relative overflow-hidden rounded-2xl mb-6 transition-all duration-700 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
                    <div className={`absolute inset-0 animate-gradient-shift ${isPremium ? 'bg-gradient-to-br from-amber-500 via-yellow-500 to-amber-600' : 'bg-gradient-to-br from-blurple via-indigo-600 to-violet-600'}`} />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.1),transparent_50%)]" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_80%,rgba(0,0,0,0.2),transparent_50%)]" />
                    <div className="relative px-6 sm:px-8 py-8 sm:py-10">
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-white/60 text-sm font-medium">👋</span>
                            <span className="text-white/60 text-sm font-medium">Welcome back</span>
                        </div>
                        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                            {firstName}
                        </h1>
                        <p className="text-sm sm:text-base text-white/50 font-medium mt-1.5">
                            {isPremium ? '✨ Premium member — enjoy your perks!' : 'Your community hub is ready.'}
                        </p>
                    </div>
                </div>

                {/* ── Profile Card ── */}
                <section className={`transition-all duration-700 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                    <div className="relative bg-discord-darker/90 backdrop-blur-xl rounded-2xl border border-discord-border/50 overflow-hidden">
                        {/* Subtle top gradient line */}
                        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blurple/40 to-transparent" />

                        <div className="p-5 sm:p-7">
                            {/* Avatar + Name + Tier */}
                            <div className="flex items-center gap-4 mb-5">
                                <div className="relative shrink-0">
                                    {draftAvatar ? (
                                        <img src={draftAvatar} alt="Avatar" className={`w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full object-cover shadow-lg ${isPremium ? 'premium-ring shadow-amber-500/10' : 'border-[3px] border-blurple/40 shadow-blurple/10'}`} />
                                    ) : (
                                        <div className={`w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full bg-gradient-to-br from-blurple to-indigo-600 flex items-center justify-center shadow-lg text-xl font-black text-white ${isPremium ? 'premium-ring shadow-amber-500/20' : 'shadow-blurple/20'}`}>
                                            {initials}
                                        </div>
                                    )}
                                    {/* Online dot */}
                                    <div className="absolute bottom-0.5 right-0.5 w-4 h-4 rounded-full bg-discord-green border-[3px] border-discord-darker" />
                                    {isPremium && (
                                        <div className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center border-2 border-discord-darker">
                                            <Crown className="w-2.5 h-2.5 text-white" strokeWidth={3} />
                                        </div>
                                    )}
                                </div>
                                <div className="min-w-0 flex-1">
                                    <h2 className="text-lg sm:text-xl font-bold text-white truncate">{user?.name}</h2>
                                    <p className="text-sm text-discord-muted truncate">{user?.email}</p>
                                </div>
                                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full shrink-0 ${isPremium ? 'bg-gradient-to-r from-amber-500/15 to-yellow-500/15 border border-amber-500/25' : 'bg-blurple/10 border border-blurple/25'}`}>
                                    {isPremium ? <Crown className="w-3.5 h-3.5 text-amber-400" /> : <HiStar className="w-3.5 h-3.5 text-blurple" />}
                                    <span className={`text-xs font-bold ${isPremium ? 'premium-badge' : 'text-blurple'}`}>
                                        {(profile?.tier?.charAt(0).toUpperCase() ?? '') + (profile?.tier?.slice(1) ?? 'Free')}
                                    </span>
                                </div>
                            </div>

                            {/* Edit actions */}
                            <div className="flex flex-wrap items-center gap-2 mb-4">
                                {!isEditingProfile ? (
                                    <button onClick={() => setIsEditingProfile(true)}
                                        className="flex items-center gap-1.5 text-xs font-semibold text-discord-muted hover:text-discord-light px-3 py-2 rounded-lg hover:bg-white/[0.04] transition-all duration-200 cursor-pointer">
                                        <HiPencilSquare className="w-3.5 h-3.5" />
                                        Edit Profile
                                    </button>
                                ) : (
                                    <>
                                        <label className="inline-flex items-center justify-center gap-2 font-semibold rounded-lg transition-all duration-300 cursor-pointer select-none text-xs px-4 py-2.5 bg-transparent text-discord-light border-2 border-discord-border hover:border-blurple hover:bg-blurple/5">
                                            <Camera className="w-3.5 h-3.5" strokeWidth={2} />
                                            {avatarUploading ? 'Uploading...' : 'Change Avatar'}
                                            <input type="file" accept="image/*" className="hidden" onChange={handleAvatarFileChange} disabled={avatarUploading || savingProfile} />
                                        </label>
                                        <button onClick={handleSaveProfile} disabled={savingProfile}
                                            className="flex items-center gap-1.5 text-xs font-bold text-white bg-blurple hover:bg-blurple-hover px-4 py-2.5 rounded-lg transition-all disabled:opacity-40 cursor-pointer">
                                            <HiCheck className="w-3.5 h-3.5" /> Save
                                        </button>
                                        <button onClick={handleCancelEdit} disabled={savingProfile || avatarUploading}
                                            className="flex items-center gap-1.5 text-xs font-semibold text-discord-muted hover:text-discord-light px-3 py-2.5 rounded-lg hover:bg-white/[0.04] transition-all cursor-pointer disabled:opacity-40">
                                            <HiXMark className="w-3.5 h-3.5" /> Cancel
                                        </button>
                                    </>
                                )}
                            </div>

                            {profileError && (
                                <div className="mb-4 px-3 py-2 rounded-lg bg-discord-red/10 border border-discord-red/25 text-xs font-semibold text-discord-red">{profileError}</div>
                            )}

                            {/* Bio */}
                            {isEditingProfile ? (
                                <div className="mb-4">
                                    <label className="block text-[11px] font-bold text-discord-faint mb-1.5 uppercase tracking-wider">Bio</label>
                                    <textarea value={draftBio} onChange={(e) => setDraftBio(e.target.value)} rows={4} maxLength={500}
                                        placeholder="Tell your community about yourself..."
                                        className="w-full rounded-lg bg-discord-darkest text-discord-white font-medium placeholder:text-discord-faint/50 outline-none resize-none border border-discord-darkest transition-all duration-200 focus:border-blurple focus:ring-2 focus:ring-blurple/30 px-4 py-3 text-sm" />
                                    <p className="mt-1 text-[10px] text-discord-faint text-right">{draftBio.length} / 500</p>
                                </div>
                            ) : profile?.bio ? (
                                <div className="mb-5 p-4 bg-discord-darkest/50 rounded-xl border border-discord-border/30">
                                    <p className="text-sm text-discord-light leading-relaxed">{profile.bio}</p>
                                </div>
                            ) : (
                                <div className="mb-5 p-4 bg-discord-darkest/30 rounded-xl border border-dashed border-discord-border/40">
                                    <p className="text-sm text-discord-faint leading-relaxed">No bio yet. Click "Edit Profile" to add one.</p>
                                </div>
                            )}

                            {/* Stats strip */}
                            <div className="grid grid-cols-3 gap-3 mb-5">
                                {stats.map(({ label, value, icon, color }, i) => (
                                    <div key={label} className="relative group text-center p-4 bg-discord-darkest/50 rounded-xl border border-discord-border/30 hover:border-discord-border-light/50 transition-all duration-300">
                                        <div className={`flex items-center justify-center gap-1.5 mb-1.5 ${color}`}>
                                            {icon}
                                        </div>
                                        <div className={`text-2xl sm:text-3xl font-black text-white animate-count-up`} style={{ animationDelay: `${300 + i * 100}ms` }}>
                                            {value}
                                        </div>
                                        <div className="text-[10px] font-semibold text-discord-faint uppercase tracking-wider mt-1">{label}</div>
                                    </div>
                                ))}
                            </div>

                            {/* Skills & Interests tags */}
                            {(profile?.skills?.length > 0 || profile?.interests?.length > 0) && (
                                <div className="space-y-4 pt-4 border-t border-discord-border/30">
                                    {profile.skills?.length > 0 && (
                                        <div>
                                            <div className="flex items-center gap-1.5 mb-2.5">
                                                <HiCodeBracket className="w-3.5 h-3.5 text-blurple" />
                                                <span className="text-[11px] font-bold text-discord-faint uppercase tracking-wider">Skills</span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {profile.skills.map((skill) => (
                                                    <span key={skill} className="px-3 py-1.5 rounded-lg bg-blurple/10 text-xs font-semibold text-blurple border border-blurple/20 hover:bg-blurple/15 transition-colors">
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                    {profile.interests?.length > 0 && (
                                        <div>
                                            <div className="flex items-center gap-1.5 mb-2.5">
                                                <HiHeart className="w-3.5 h-3.5 text-rose-400" />
                                                <span className="text-[11px] font-bold text-discord-faint uppercase tracking-wider">Interests</span>
                                            </div>
                                            <div className="flex flex-wrap gap-2">
                                                {profile.interests.map((interest) => (
                                                    <span key={interest} className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-xs font-semibold text-rose-300 border border-rose-500/20 hover:bg-rose-500/15 transition-colors">
                                                        {interest}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </section>

                {/* ── Quick Actions Grid ── */}
                <section className="mt-6">
                    <h2 className={`text-[11px] font-bold text-discord-faint uppercase tracking-wider mb-3 pl-1 transition-all duration-700 delay-300 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
                        Quick Actions
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {quickActions.map((action, i) => (
                            <div key={action.path}
                                onClick={() => navigate(action.path)}
                                className={`group relative bg-discord-darker/70 rounded-xl border border-discord-border/40 p-4 sm:p-5
                                    hover:bg-discord-darker hover:border-discord-border-light/50 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/20
                                    active:scale-[0.98] transition-all duration-300 cursor-pointer overflow-hidden
                                    ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                                style={{ transitionDelay: `${400 + i * 80}ms` }}>
                                {/* Hover glow */}
                                <div className={`absolute -top-12 -right-12 w-24 h-24 rounded-full bg-gradient-to-br ${action.gradient} opacity-0 group-hover:opacity-[0.07] blur-2xl transition-opacity duration-500`} />

                                <div className="relative flex items-start gap-3.5">
                                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${action.gradient} flex items-center justify-center text-white shrink-0 shadow-lg group-hover:shadow-xl transition-shadow duration-300`}>
                                        {action.icon}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between">
                                            <p className="text-sm font-bold text-white group-hover:text-white">{action.label}</p>
                                            <HiChevronRight className="w-4 h-4 text-discord-faint group-hover:text-discord-light group-hover:translate-x-0.5 transition-all duration-200 shrink-0" />
                                        </div>
                                        <p className="text-xs text-discord-faint mt-0.5 leading-relaxed">{action.desc}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Bottom spacing */}
                <div className="h-8" />
            </main>
        </div>
    );
};

export default DashboardPage;
