import { useState, useEffect } from 'react';
import { Hash, Plus, X, ChevronDown, Lock, Menu, Layers, Crown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useChannelStore } from '../stores/channelStore';
import { useAuthStore } from '../stores/authStore';
import { useWorkspaceStore } from '../stores/workspaceStore';
import { useProfileStore } from '../stores/profileStore';

const Sidebar = ({ isOpen, onClose }) => {
    const navigate = useNavigate();
    const [showForm, setShowForm] = useState(false);
    const [newName, setNewName] = useState('');
    const [newDesc, setNewDesc] = useState('');
    const [newIsPremium, setNewIsPremium] = useState(false);
    const [formError, setFormError] = useState('');

    const { channels, activeChannelId, fetchChannels, createChannel, setActiveChannel, isLoading } = useChannelStore();
    const { user } = useAuthStore();
    const { profile } = useProfileStore();
    const { activeCommunityId } = useWorkspaceStore();
    const activeMembership = user?.memberships?.find((m) => {
        const membershipCommunityId = typeof m.communityId === 'string' ? m.communityId : m.communityId?._id;
        return membershipCommunityId === activeCommunityId;
    });
    const canCreateChannels = ['admin', 'moderator'].includes(activeMembership?.role);
    const isFreeTier = (profile?.tier || 'free') === 'free';

    useEffect(() => { fetchChannels(); }, [activeCommunityId]);

    const handleCreate = async (e) => {
        e.preventDefault();
        setFormError('');
        if (!newName.trim()) { setFormError('Channel name is required'); return; }
        try {
            await createChannel(newName, newDesc, newIsPremium);
            setNewName(''); setNewDesc(''); setNewIsPremium(false); setShowForm(false);
        } catch (err) { setFormError(err.message); }
    };

    const handleChannelClick = (channel) => {
        if (channel?.isPremium && isFreeTier) { navigate('/upgrade'); onClose?.(); return; }
        const channelId = channel?._id ?? null;
        setActiveChannel(channelId);
        onClose?.();
    };

    const content = (
        <div className="flex flex-col h-full">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-discord-darkest/60 shadow-sm">
                <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blurple" strokeWidth={2.5} />
                    <span className="text-sm font-bold tracking-tight text-discord-white">Channels</span>
                </div>
                <div className="flex items-center gap-1">
                    {canCreateChannels && (
                        <button onClick={() => setShowForm(!showForm)}
                            className="w-7 h-7 rounded-md hover:bg-discord-border-light/30 flex items-center justify-center transition-colors cursor-pointer"
                            title="Create channel">
                            <Plus className="w-4 h-4 text-discord-muted hover:text-discord-light" strokeWidth={2} />
                        </button>
                    )}
                    <button onClick={onClose}
                        className="w-7 h-7 rounded-md hover:bg-discord-border-light/30 flex items-center justify-center transition-colors cursor-pointer md:hidden">
                        <X className="w-4 h-4 text-discord-muted" strokeWidth={2} />
                    </button>
                </div>
            </div>

            {/* Create channel form */}
            {showForm && (
                <form onSubmit={handleCreate} className="px-3 pt-3 pb-2 border-b border-discord-darkest/40 animate-slide-down">
                    <input type="text" value={newName}
                        onChange={(e) => { setNewName(e.target.value); setFormError(''); }}
                        placeholder="channel-name" maxLength={30}
                        className="w-full rounded-md bg-discord-darkest text-xs text-discord-white font-medium placeholder:text-discord-faint/50 outline-none border border-discord-darkest focus:border-blurple transition-all px-3 py-2 mb-2" />
                    <input type="text" value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        placeholder="Description (optional)" maxLength={120}
                        className="w-full rounded-md bg-discord-darkest text-xs text-discord-white font-medium placeholder:text-discord-faint/50 outline-none border border-discord-darkest focus:border-blurple transition-all px-3 py-2 mb-2" />
                    <label className="flex items-center gap-2 mb-2 text-xs font-semibold text-discord-light cursor-pointer select-none">
                        <input type="checkbox" checked={newIsPremium}
                            onChange={(e) => setNewIsPremium(e.target.checked)}
                            className="rounded border-discord-border" />
                        Premium channel
                    </label>
                    {formError && <p className="text-[11px] text-discord-red font-medium mb-1.5">{formError}</p>}
                    <div className="flex gap-2">
                        <button type="submit" disabled={isLoading}
                            className="flex-1 px-3 py-1.5 rounded-md bg-blurple text-xs font-bold text-white hover:bg-blurple-hover transition-all cursor-pointer disabled:opacity-50">
                            {isLoading ? 'Creating…' : 'Create'}
                        </button>
                        <button type="button"
                            onClick={() => { setShowForm(false); setFormError(''); }}
                            className="px-3 py-1.5 rounded-md bg-discord-darkest text-xs font-semibold text-discord-muted hover:text-discord-light transition-colors cursor-pointer">
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            {/* Channel list */}
            <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
                {/* All Posts */}
                <button onClick={() => handleChannelClick(null)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-left transition-all duration-150 cursor-pointer group
                        ${!activeChannelId
                            ? 'bg-discord-border-light/30 text-discord-white'
                            : 'text-discord-muted hover:bg-discord-border-light/15 hover:text-discord-light'
                        }`}>
                    <Layers className="w-4 h-4 shrink-0" strokeWidth={2} />
                    <span className="text-sm font-medium truncate">All Posts</span>
                </button>

                {/* Channel items */}
                {channels.map((ch) => {
                    const isActive = activeChannelId === ch._id;
                    return (
                        <button key={ch._id} onClick={() => handleChannelClick(ch)}
                            className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-left transition-all duration-150 cursor-pointer group
                                ${isActive
                                    ? 'bg-discord-border-light/30 text-discord-white'
                                    : 'text-discord-muted hover:bg-discord-border-light/15 hover:text-discord-light'
                                }`}
                            title={ch.description || ch.name}>
                            {ch.isPremium || ch.isPrivate
                                ? <Lock className="w-4 h-4 shrink-0" strokeWidth={2} />
                                : <Hash className="w-4 h-4 shrink-0" strokeWidth={2} />}
                            <span className="text-sm font-medium truncate">{ch.name}</span>
                            {ch.isPremium && (
                                <span className="ml-auto text-[10px] font-bold uppercase tracking-wide text-blurple bg-blurple/10 px-1.5 py-0.5 rounded">
                                    Pro
                                </span>
                            )}
                        </button>
                    );
                })}

                {channels.length === 0 && !isLoading && (
                    <div className="text-center py-6">
                        <Hash className="w-5 h-5 text-discord-faint mx-auto mb-2" strokeWidth={1.5} />
                        <p className="text-[11px] text-discord-faint font-medium">No channels yet</p>
                    </div>
                )}
            </nav>

            {/* Premium status pill */}
            {['premium', 'enterprise'].includes(profile?.tier) && (
                <div className="mx-3 mb-3 px-3 py-2 rounded-lg bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border border-amber-500/20 flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-gradient-to-br from-amber-400 to-yellow-500 flex items-center justify-center shrink-0">
                        <Crown className="w-3 h-3 text-white" strokeWidth={2.5} />
                    </div>
                    <span className="text-[11px] font-bold premium-badge">Premium Plan Active</span>
                </div>
            )}
        </div>
    );

    return (
        <>
            {/* Desktop sidebar */}
            <aside className="hidden md:flex w-60 shrink-0 bg-discord-sidebar border-r border-discord-darkest/60 flex-col overflow-y-auto">
                {content}
            </aside>

            {/* Mobile overlay */}
            {isOpen && (
                <>
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 md:hidden" onClick={onClose} />
                    <aside className="fixed top-0 left-0 bottom-0 w-72 bg-discord-sidebar z-50 shadow-2xl animate-slide-right md:hidden">
                        {content}
                    </aside>
                </>
            )}
        </>
    );
};

export default Sidebar;
