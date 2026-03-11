import { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
    Sparkles, LogOut, ArrowLeft, Users, Shield, Check, AlertTriangle,
    ChevronDown, Building2, ShieldCheck, UserCheck, UserMinus, Clock,
    Star, Search, Crown,
} from 'lucide-react';
import Button from '../components/Button';
import { createPortal } from 'react-dom';
import { useMemberStore } from '../stores/memberStore';
import { useWorkspaceStore } from '../stores/workspaceStore';
import { useAuthStore } from '../stores/authStore';

const RoleBadge = ({ role }) => {
    const map = {
        admin: { label: 'Admin', cls: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
        moderator: { label: 'Moderator', cls: 'bg-violet-500/10 text-violet-400 border-violet-500/20' },
        member: { label: 'Member', cls: 'bg-discord-border-light/20 text-discord-muted border-discord-border' },
    };
    const { label, cls } = map[role] ?? map.member;
    return (
        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${cls}`}>
            {role === 'admin' && <Shield className="w-2.5 h-2.5" strokeWidth={2.5} />}
            {role === 'moderator' && <ShieldCheck className="w-2.5 h-2.5" strokeWidth={2.5} />}
            {label}
        </span>
    );
};

const Avatar = ({ name, avatar, size = 'md', premium = false }) => {
    const sizeMap = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm' };
    const cls = sizeMap[size] ?? sizeMap.md;
    const initial = name?.charAt(0).toUpperCase() ?? '?';
    if (avatar) return <img src={avatar} alt={name} className={`${cls} rounded-full object-cover border-2 shadow-sm shrink-0 ${premium ? 'premium-ring' : 'border-discord-border'}`} />;
    return (
        <div className={`${cls} rounded-full bg-gradient-to-br from-blurple to-indigo-600 flex items-center justify-center font-black text-white shadow-sm shrink-0 ${premium ? 'premium-ring' : ''}`}>
            {initial}
        </div>
    );
};

const RoleDropdown = ({ member, communityId, onUpdate }) => {
    const [open, setOpen] = useState(false);
    const [dropPos, setDropPos] = useState({ top: 0, right: 0 });
    const [loading, setLoading] = useState(false);
    const btnRef = useRef(null);
    const { updateRole } = useMemberStore();

    if (member.communityRole === 'admin') return <span className="text-[11px] text-discord-faint font-medium italic">—</span>;

    const actions = member.communityRole === 'moderator'
        ? [{ label: 'Demote to Member', role: 'member', icon: UserMinus, cls: 'text-rose-400 hover:bg-rose-500/10' }]
        : [{ label: 'Promote to Moderator', role: 'moderator', icon: UserCheck, cls: 'text-violet-400 hover:bg-violet-500/10' }];

    const handleToggle = () => {
        if (!open && btnRef.current) {
            const rect = btnRef.current.getBoundingClientRect();
            setDropPos({ top: rect.bottom + 6, right: window.innerWidth - rect.right });
        }
        setOpen((o) => !o);
    };

    const handleSelect = async (role) => {
        setOpen(false); setLoading(true);
        try { await updateRole(communityId, member._id, role); onUpdate?.(); }
        catch { } finally { setLoading(false); }
    };

    return (
        <div className="relative">
            <button ref={btnRef} onClick={handleToggle} disabled={loading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold
                    bg-discord-darkest text-discord-muted hover:bg-discord-border-light/15 hover:text-discord-light
                    border border-discord-border transition-all duration-200 cursor-pointer disabled:opacity-50">
                {loading
                    ? <div className="w-3 h-3 rounded-full border-2 border-blurple border-t-transparent animate-spin" />
                    : <>Manage <ChevronDown className={`w-3 h-3 transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={2} /></>
                }
            </button>
            {open && createPortal(
                <>
                    <div className="fixed inset-0 z-[9990]" onClick={() => setOpen(false)} />
                    <div style={{ top: dropPos.top, right: dropPos.right }}
                        className="fixed w-52 bg-discord-darkest border border-discord-border rounded-xl shadow-2xl z-[9999] overflow-hidden animate-slide-down">
                        {actions.map(({ label, role, icon: Icon, cls }) => (
                            <button key={role} onClick={() => handleSelect(role)}
                                className={`w-full flex items-center gap-2.5 px-4 py-3 text-left text-xs font-semibold transition-colors cursor-pointer ${cls}`}>
                                <Icon className="w-3.5 h-3.5" strokeWidth={2} /> {label}
                            </button>
                        ))}
                    </div>
                </>,
                document.body
            )}
        </div>
    );
};

const MembersPage = () => {
    const [mounted, setMounted] = useState(false);
    const [pickerOpen, setPickerOpen] = useState(false);
    const [search, setSearch] = useState('');
    const [toastMsg, setToastMsg] = useState('');
    const navigate = useNavigate();

    const { logout, user } = useAuthStore();
    const { activeCommunityId, setActiveCommunity } = useWorkspaceStore();
    const { members, isLoading, error, successMessage, fetchMembers, clearError, clearSuccess } = useMemberStore();

    const managedCommunities = (user?.memberships ?? []).filter(
        (m) => ['admin', 'moderator'].includes(m.role) && m.communityId?._id
    );
    const activeMembership = managedCommunities.find(
        (m) => (m.communityId?._id ?? m.communityId) === activeCommunityId
    ) ?? managedCommunities[0] ?? null;
    const activeCommunity = activeMembership
        ? { _id: activeMembership.communityId._id ?? activeMembership.communityId, name: activeMembership.communityId.name ?? 'Community' }
        : null;

    const isAdmin = user?.role === 'admin';
    const hasAccess = managedCommunities.length > 0;

    useEffect(() => { const t = setTimeout(() => setMounted(true), 80); return () => clearTimeout(t); }, []);
    useEffect(() => { if (activeCommunity?._id) fetchMembers(activeCommunity._id); }, [activeCommunity?._id]);
    useEffect(() => {
        if (successMessage) {
            setToastMsg(successMessage);
            const t = setTimeout(() => { setToastMsg(''); clearSuccess(); }, 3000);
            return () => clearTimeout(t);
        }
    }, [successMessage]);

    const handleLogout = async () => { await logout(); navigate('/login'); };
    const handleSelectCommunity = (membership) => {
        const id = membership.communityId?._id ?? membership.communityId;
        setActiveCommunity(id); setPickerOpen(false);
    };

    const COLORS = ['from-violet-500 to-purple-600', 'from-blue-500 to-cyan-600', 'from-emerald-500 to-teal-600', 'from-rose-500 to-pink-600', 'from-amber-500 to-orange-600'];
    const multiCommunity = managedCommunities.length > 1;
    const noCommunity = !activeCommunity && !isLoading;

    const filtered = members.filter((m) =>
        m.name?.toLowerCase().includes(search.toLowerCase()) || m.email?.toLowerCase().includes(search.toLowerCase())
    );

    const modCount = members.filter((m) => m.communityRole === 'moderator').length;
    const memberCount = members.filter((m) => m.communityRole === 'member').length;

    if (!hasAccess) {
        return (
            <div className="min-h-screen min-h-[100dvh] bg-discord-darkest flex flex-col items-center justify-center px-4">
                <div className="w-16 h-16 rounded-2xl bg-rose-500/10 flex items-center justify-center mb-5">
                    <Shield className="w-7 h-7 text-rose-400" strokeWidth={1.5} />
                </div>
                <h1 className="text-xl font-black text-white mb-2">Access Denied</h1>
                <p className="text-sm text-discord-faint text-center max-w-xs mb-6">
                    You must be an admin or moderator of a community to view its member directory.
                </p>
                <Button variant="primary" onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen min-h-[100dvh] bg-discord-darkest relative overflow-hidden flex flex-col">
            {/* Ambient */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-28 -left-24 w-72 h-72 rounded-full bg-blurple/[0.06] blur-[100px]" />
                <div className="absolute bottom-[20%] -right-20 w-56 h-56 rounded-full bg-indigo-600/[0.04] blur-[80px]" />
            </div>

            {/* Header */}
            <header className={`sticky top-0 z-30 bg-discord-darkest/80 backdrop-blur-xl border-b border-discord-border/30
                flex items-center justify-between px-4 sm:px-8 py-3.5
                transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'}`}>
                <div className="flex items-center gap-2 shrink-0">
                    <Link to="/dashboard" className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-blurple flex items-center justify-center shadow-md shadow-blurple/20">
                            <Sparkles className="w-4 h-4 text-white" strokeWidth={2.5} />
                        </div>
                        <span className="text-sm font-bold tracking-tight text-white hidden sm:inline">CircleCore</span>
                    </Link>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blurple/10 border border-blurple/20">
                        <Shield className="w-3.5 h-3.5 text-blurple" strokeWidth={2} />
                        <span className="text-[10px] font-bold text-blurple uppercase tracking-wider">Admin</span>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => navigate('/feed')}>
                        <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2} />
                        <span className="hidden sm:inline ml-1">Back to Feed</span>
                    </Button>
                    <Button variant="ghost" size="sm" onClick={handleLogout} icon={<LogOut className="w-3.5 h-3.5" strokeWidth={2} />}>
                        <span className="hidden sm:inline">Log Out</span>
                    </Button>
                </div>
            </header>

            {/* Toast */}
            {toastMsg && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 animate-fade-in">
                    <div className="flex items-center gap-2 px-5 py-3 rounded-xl bg-discord-darker text-white text-sm font-semibold shadow-2xl border border-discord-border">
                        <Check className="w-4 h-4 text-discord-green" strokeWidth={2.5} /> {toastMsg}
                    </div>
                </div>
            )}

            {/* Body */}
            <main className="relative z-40 flex-1 w-full max-w-[960px] mx-auto px-4 sm:px-8 py-8">
                {/* Title + Picker */}
                <div className={`relative z-50 mb-8 transition-all duration-700 delay-100 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-md">
                                <Users className="w-5 h-5 text-white" strokeWidth={2} />
                            </div>
                            <div>
                                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">Member Directory</h1>
                                <p className="text-sm text-discord-muted font-medium">
                                    {activeCommunity?.name ? `Members of ${activeCommunity.name}` : 'Select a community to view members.'}
                                </p>
                            </div>
                        </div>

                        {multiCommunity && (
                            <div className="relative shrink-0 z-50">
                                <button onClick={() => setPickerOpen((o) => !o)}
                                    className="flex items-center gap-2.5 px-4 py-2.5 bg-discord-darker border border-discord-border
                                        rounded-xl shadow-sm hover:border-discord-border-light transition-all duration-200 cursor-pointer text-sm font-semibold text-white">
                                    <Building2 className="w-4 h-4 text-blurple shrink-0" strokeWidth={2} />
                                    <span className="max-w-[140px] truncate">{activeCommunity?.name || 'Select Community'}</span>
                                    <ChevronDown className={`w-4 h-4 text-discord-muted transition-transform duration-200 ${pickerOpen ? 'rotate-180' : ''}`} strokeWidth={2} />
                                </button>

                                {pickerOpen && (
                                    <>
                                        <div className="fixed inset-0 z-30" onClick={() => setPickerOpen(false)} />
                                        <div className="absolute right-0 mt-2 w-64 bg-discord-darkest border border-discord-border rounded-xl shadow-2xl z-40 overflow-hidden animate-slide-down">
                                            <div className="px-3 py-2 border-b border-discord-border/30">
                                                <span className="text-[10px] font-bold text-discord-faint uppercase tracking-wider">Your Communities</span>
                                            </div>
                                            <div className="py-1.5 max-h-64 overflow-y-auto">
                                                {managedCommunities.map((m, i) => {
                                                    const id = m.communityId?._id ?? m.communityId;
                                                    const name = m.communityId?.name ?? 'Community';
                                                    const isSelected = id === activeCommunity?._id;
                                                    return (
                                                        <button key={id} onClick={() => handleSelectCommunity(m)}
                                                            className={`w-full flex items-center gap-3 px-4 py-2.5 text-left transition-colors cursor-pointer
                                                                ${isSelected ? 'bg-blurple/10' : 'hover:bg-discord-border-light/10'}`}>
                                                            <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${COLORS[i % COLORS.length]} flex items-center justify-center shrink-0 text-white font-black text-xs`}>
                                                                {name.charAt(0).toUpperCase()}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className={`text-sm font-semibold truncate ${isSelected ? 'text-blurple' : 'text-white'}`}>{name}</p>
                                                                <p className="text-[11px] text-discord-faint capitalize">{m.role}</p>
                                                            </div>
                                                            {isSelected && <Check className="w-3.5 h-3.5 text-blurple shrink-0" strokeWidth={2.5} />}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {isLoading && !members.length && (
                    <div className="flex items-center justify-center py-20">
                        <div className="w-8 h-8 rounded-full border-3 border-blurple border-t-transparent animate-spin" />
                    </div>
                )}

                {noCommunity && (
                    <div className={`transition-all duration-700 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                        <div className="bg-discord-darker rounded-xl p-8 border border-discord-border/50 text-center">
                            <div className="w-16 h-16 rounded-2xl bg-violet-500/10 flex items-center justify-center mx-auto mb-4">
                                <Users className="w-7 h-7 text-violet-400" strokeWidth={1.5} />
                            </div>
                            <p className="text-sm font-bold text-white mb-2">No community found</p>
                            <p className="text-xs text-discord-faint mb-4 max-w-sm mx-auto">Create a community first, then come back to manage your members.</p>
                            <Button variant="primary" onClick={() => navigate('/create-community')}>Create Community</Button>
                        </div>
                    </div>
                )}

                {activeCommunity && !isLoading && (
                    <>
                        {/* Stats row */}
                        <div className={`grid grid-cols-3 gap-3 mb-6 transition-all duration-700 delay-200 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                            {[
                                { label: 'Total Members', value: members.length, color: 'text-white', icon: Users },
                                { label: 'Moderators', value: modCount, color: 'text-violet-400', icon: ShieldCheck },
                                { label: 'Members', value: memberCount, color: 'text-discord-muted', icon: UserCheck },
                            ].map(({ label, value, color, icon: Icon }) => (
                                <div key={label} className="bg-discord-darker rounded-xl p-4 border border-discord-border/50">
                                    <div className="flex items-center gap-1.5 mb-1">
                                        <Icon className={`w-3.5 h-3.5 ${color}`} strokeWidth={2} />
                                        <span className="text-[10px] font-semibold text-discord-faint uppercase tracking-wider">{label}</span>
                                    </div>
                                    <p className={`text-2xl font-black ${color}`}>{value}</p>
                                </div>
                            ))}
                        </div>

                        {error && (
                            <div className="mb-4 p-3 rounded-xl bg-discord-red/10 border border-discord-red/20 flex items-center gap-2 animate-fade-in">
                                <AlertTriangle className="w-4 h-4 text-discord-red shrink-0" strokeWidth={2} />
                                <p className="text-xs font-semibold text-discord-red flex-1">{error}</p>
                                <button onClick={clearError} className="text-xs font-bold text-discord-red hover:underline cursor-pointer">Dismiss</button>
                            </div>
                        )}

                        {/* Search */}
                        <div className={`mb-4 transition-all duration-700 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                            <div className="relative">
                                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-discord-faint" strokeWidth={2} />
                                <input type="text" placeholder="Search members by name or email…" value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-discord-darkest text-sm text-discord-white placeholder:text-discord-faint/50 font-medium
                                        outline-none border border-discord-darkest focus:border-blurple focus:ring-2 focus:ring-blurple/30 transition-all duration-200" />
                            </div>
                        </div>

                        {/* Member table */}
                        <div className={`transition-all duration-700 delay-400 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                            <div className="bg-discord-darker rounded-xl border border-discord-border/50 overflow-hidden">
                                <div className="hidden sm:grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-4 px-5 py-3 border-b border-discord-border/30 bg-discord-darkest/40">
                                    {['Member', 'Role', 'Reputation', 'Joined', 'Actions'].map((h) => (
                                        <span key={h} className="text-[10px] font-bold text-discord-faint uppercase tracking-wider">{h}</span>
                                    ))}
                                </div>

                                {filtered.length === 0 ? (
                                    <div className="text-center py-16">
                                        <Users className="w-8 h-8 text-discord-faint mx-auto mb-3" strokeWidth={1.5} />
                                        <p className="text-sm font-semibold text-white mb-1">No members found</p>
                                        <p className="text-xs text-discord-faint">{search ? 'Try a different search term.' : 'This community has no members yet.'}</p>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-discord-border/20">
                                        {filtered.map((member) => (
                                            <div key={member._id}
                                                className="grid grid-cols-1 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] gap-3 sm:gap-4 px-5 py-4 hover:bg-discord-border-light/5 transition-colors items-center">
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <Avatar name={member.name} avatar={member.avatar} premium={['premium', 'enterprise'].includes(member.tier || 'free')} />
                                                    <div className="min-w-0">
                                                        <p className="text-sm font-bold text-white truncate flex items-center gap-1.5">
                                                            {member.name}
                                                            {['premium', 'enterprise'].includes(member.tier || 'free') && (
                                                                <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-gradient-to-r from-amber-500/15 to-yellow-500/15 border border-amber-500/25">
                                                                    <Crown className="w-2.5 h-2.5 text-amber-400" strokeWidth={2.5} />
                                                                    <span className="text-[9px] font-black premium-badge">PRO</span>
                                                                </span>
                                                            )}
                                                            {member.isBanned && (
                                                                <span className="text-[9px] font-bold uppercase bg-discord-red/10 text-discord-red border border-discord-red/20 px-1.5 py-0.5 rounded-full">
                                                                    Banned
                                                                </span>
                                                            )}
                                                            {member.isSuspended && !member.isBanned && (
                                                                <span className="text-[9px] font-bold uppercase bg-orange-500/10 text-orange-400 border border-orange-500/20 px-1.5 py-0.5 rounded-full">
                                                                    Suspended
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-discord-faint truncate">{member.email}</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-center sm:block">
                                                    <span className="text-[10px] font-bold text-discord-faint uppercase tracking-wider sm:hidden mr-2">Role:</span>
                                                    <RoleBadge role={member.communityRole} />
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <span className="text-[10px] font-bold text-discord-faint uppercase tracking-wider sm:hidden">Rep:</span>
                                                    <Star className="w-3.5 h-3.5 text-blurple hidden sm:block" strokeWidth={2} />
                                                    <span className="text-sm font-bold text-white">{member.reputation ?? 0}</span>
                                                </div>
                                                <div className="flex items-center gap-1.5 text-xs text-discord-muted">
                                                    <Clock className="w-3.5 h-3.5 text-discord-faint hidden sm:block" strokeWidth={2} />
                                                    <span>{member.joinedAt ? new Date(member.joinedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'}</span>
                                                </div>
                                                <div className="flex justify-start sm:justify-end">
                                                    {isAdmin
                                                        ? <RoleDropdown member={member} communityId={activeCommunity._id} />
                                                        : <span className="text-[11px] text-discord-faint font-medium italic">—</span>
                                                    }
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <p className="text-center text-xs text-discord-faint mt-3">
                                Showing {filtered.length} of {members.length} member{members.length !== 1 ? 's' : ''}
                            </p>
                        </div>
                    </>
                )}
            </main>
        </div>
    );
};

export default MembersPage;
