import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Sparkles, Crown, ArrowLeft } from 'lucide-react';
import Button from '../components/Button';
import { useProfileStore } from '../stores/profileStore';
import { useBillingStore } from '../stores/billingStore';

const UpgradePage = () => {
    const navigate = useNavigate();
    const { profile } = useProfileStore();
    const { createCheckoutSession, isLoading, error } = useBillingStore();

    const isPremium = useMemo(
        () => ['premium', 'enterprise'].includes(profile?.tier || 'free'),
        [profile?.tier]
    );

    const handleSubscribe = async () => {
        try {
            const data = await createCheckoutSession();
            if (data?.url) {
                window.location.href = data.url;
            }
        } catch {
            // Store error is shown below.
        }
    };

    return (
        <div className="min-h-screen min-h-[100dvh] bg-discord-darkest px-4 py-10 relative overflow-hidden">
            {/* Ambient background */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-28 -left-24 w-72 h-72 rounded-full bg-blurple/[0.08] blur-[100px]" />
                <div className="absolute bottom-[20%] -right-20 w-56 h-56 rounded-full bg-indigo-600/[0.05] blur-[80px]" />
            </div>

            <div className="relative z-10 max-w-5xl mx-auto">
                <button onClick={() => navigate(-1)}
                    className="flex items-center gap-1.5 text-sm font-semibold text-discord-muted hover:text-discord-light transition-colors cursor-pointer mb-6">
                    <ArrowLeft className="w-4 h-4" strokeWidth={2} />
                    Back
                </button>
                <div className="text-center mb-8">
                    <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mb-2">Upgrade Your Membership</h1>
                    <p className="text-sm sm:text-base text-discord-muted font-medium">Unlock premium channels and advanced community perks.</p>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                    <section className="bg-discord-darker border border-discord-border/50 rounded-3xl p-6 shadow-xl">
                        <div className="flex items-center gap-2 mb-3">
                            <Sparkles className="w-4 h-4 text-discord-faint" />
                            <h2 className="text-xl font-black text-white">Free</h2>
                        </div>
                        <p className="text-sm text-discord-faint mb-4">$0 / month</p>
                        <ul className="space-y-2 text-sm text-discord-light">
                            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-discord-green" />Community feed access</li>
                            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-discord-green" />Basic posting and replies</li>
                            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-discord-green" />Core profile and reputation</li>
                        </ul>
                    </section>

                    <section className="bg-gradient-to-br from-blurple/20 to-indigo-600/10 border border-blurple/30 rounded-3xl p-6 shadow-xl">
                        <div className="flex items-center gap-2 mb-3">
                            <Crown className="w-4 h-4 text-blurple" />
                            <h2 className="text-xl font-black text-white">Premium</h2>
                        </div>
                        <p className="text-sm text-discord-light mb-4">Monthly recurring via Stripe</p>
                        <ul className="space-y-2 text-sm text-discord-light mb-6">
                            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-discord-green" />Access to premium channels</li>
                            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-discord-green" />Premium badge visibility</li>
                            <li className="flex items-center gap-2"><Check className="w-4 h-4 text-discord-green" />Priority community perks</li>
                        </ul>

                        {isPremium ? (
                            <Button variant="secondary" fullWidth onClick={() => navigate('/dashboard')}>
                                You Are Already Premium
                            </Button>
                        ) : (
                            <Button variant="primary" fullWidth onClick={handleSubscribe} loading={isLoading}>
                                Subscribe Now
                            </Button>
                        )}
                    </section>
                </div>

                {error && (
                    <p className="mt-4 text-sm font-semibold text-discord-red text-center">{error}</p>
                )}
            </div>
        </div>
    );
};

export default UpgradePage;
