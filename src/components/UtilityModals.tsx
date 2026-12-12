import React, {useEffect, useState} from 'react';
import {
  Heart,
  HelpCircle,
  Lock,
  LogOut,
  PackageCheck,
  Plus,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {FAQS} from '../data/catalog';
import {signInWithGoogle} from '../lib/firebase';
import {OrderRecord, Product, StoreSettings, UserSession} from '../types/store';
import {ProductVisual} from './ProductVisual';

interface UtilityModalsProps {
  activeModal: 'faq' | 'track' | 'auth' | 'wishlist' | 'admin-gate' | null;
  onClose: () => void;
  orders: OrderRecord[];
  products: Product[];
  wishlistIds: string[];
  settings: StoreSettings;
  user: UserSession | null;
  onSignOut: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
  onUnlockAdmin: (passwordAttempt: string) => Promise<boolean> | boolean;
}

export const UtilityModals: React.FC<UtilityModalsProps> = ({
  activeModal,
  onClose,
  orders,
  products,
  wishlistIds,
  settings,
  user,
  onSignOut,
  onToggleWishlist,
  onAddToCart,
  onSelectProduct,
  onUnlockAdmin,
}) => {
  const [orderQuery, setOrderQuery] = useState('');
  const [searchedOrder, setSearchedOrder] = useState<OrderRecord | null | 'not-found'>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  const [adminPwInput, setAdminPwInput] = useState('');
  const [adminPwError, setAdminPwError] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  useEffect(() => {
    setAdminPwInput('');
    setAdminPwError('');
    setAdminLoading(false);
    setAuthError('');
    setAuthLoading(false);
    setSearchedOrder(null);
  }, [activeModal]);

  if (!activeModal) return null;

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));

  const handleTrackSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = orderQuery.trim().toUpperCase();
    if (!q) return;
    const localMatch = orders.find((o) => o.id.toUpperCase() === q);
    if (localMatch) {
      setSearchedOrder(localMatch);
      return;
    }
    setTrackingLoading(true);
    try {
      const res = await fetch(`/api/orders/track/${encodeURIComponent(q)}`);
      if (res.ok) {
        const data = (await res.json()) as {order?: OrderRecord};
        setSearchedOrder(data.order ?? 'not-found');
      } else {
        setSearchedOrder('not-found');
      }
    } catch {
      setSearchedOrder('not-found');
    } finally {
      setTrackingLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError('');
    setAuthLoading(true);
    try {
      await signInWithGoogle();
      onClose();
    } catch (err) {
      const msg =
        err instanceof Error && err.message.includes('popup-closed')
          ? 'Sign-in window was closed before completing.'
          : 'Google sign-in could not be completed. Please allow popups and try again.';
      setAuthError(msg);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminLoading(true);
    setAdminPwError('');
    try {
      const ok = await onUnlockAdmin(adminPwInput);
      if (ok) {
        setAdminPwInput('');
        setAdminPwError('');
        onClose();
      } else {
        setAdminPwError('Incorrect Admin Password. Access denied.');
      }
    } catch {
      setAdminPwError('Unable to verify admin password right now.');
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-2xl max-w-lg w-full p-5 sm:p-6 shadow-2xl border border-slate-200 max-h-[90dvh] overflow-y-auto relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {activeModal === 'admin-gate' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-lg bg-[#0D2B4E] text-white flex items-center justify-center">
                <Lock className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Admin Panel Protected
                </h2>
                <p className="text-xs text-slate-500">
                  Authorized store administrator password required.
                </p>
              </div>
            </div>

            <form onSubmit={handleAdminSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Enter Admin Password
                </label>
                <input
                  type="password"
                  required
                  autoFocus
                  value={adminPwInput}
                  onChange={(e) => {
                    setAdminPwInput(e.target.value);
                    setAdminPwError('');
                  }}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#0D2B4E]"
                />
              </div>

              {adminPwError && (
                <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                  {adminPwError}
                </p>
              )}

              <button
                type="submit"
                disabled={adminLoading}
                className="w-full py-2.5 px-4 bg-[#0D2B4E] hover:bg-[#091F3A] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {adminLoading ? 'Verifying...' : 'Unlock Admin Dashboard'}
              </button>
            </form>
          </div>
        )}

        {activeModal === 'wishlist' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <Heart className="w-5 h-5 text-[#D90479] fill-[#D90479]" />
              <h2 className="text-xl font-bold text-slate-900">
                Saved Wishlist ({wishlistProducts.length})
              </h2>
            </div>

            {wishlistProducts.length === 0 ? (
              <p className="text-sm text-slate-500 py-8 text-center">
                Tap the heart icon on any product to save it here for later.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {wishlistProducts.map((p) => (
                  <div key={p.id} className="py-3 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectProduct(p);
                      }}
                      className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-200 p-1 shrink-0">
                        <ProductVisual
                          imageSrc={p.imageSrc}
                          visualVariant={p.visualVariant}
                          alt={p.name}
                          compact
                          className="object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">{p.name}</p>
                        <p className="text-xs font-bold text-[#D90479] tabular-nums">
                          ৳{p.price.toLocaleString()}
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onAddToCart(p)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#0D2B4E] hover:bg-[#091F3A] text-white text-xs font-semibold rounded-lg cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleWishlist(p.id)}
                        aria-label="Remove from wishlist"
                        className="p-1.5 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeModal === 'faq' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-5 h-5 text-[#D90479]" />
              <h2 className="text-xl font-bold text-slate-900">FAQs &amp; Customer Support</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {FAQS.map((item) => (
                <div key={item.q} className="py-3.5">
                  <h3 className="text-sm font-semibold text-slate-900">{item.q}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">{item.a}</p>
                </div>
              ))}
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-600">
              Direct Support &amp; WhatsApp Order Desk:{' '}
              <span className="font-semibold text-slate-900 tabular-nums">{settings.supportPhone}</span>
            </div>
          </div>
        )}

        {activeModal === 'track' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <PackageCheck className="w-5 h-5 text-[#D90479]" />
              <h2 className="text-xl font-bold text-slate-900">Track Your Order</h2>
            </div>

            <form onSubmit={handleTrackSearch} className="flex gap-2">
              <input
                type="text"
                value={orderQuery}
                onChange={(e) => setOrderQuery(e.target.value)}
                placeholder="Enter Order ID (e.g. ST-1042)"
                className="flex-1 min-w-0 px-3.5 py-2 text-base sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-[#D90479]"
              />
              <button
                type="submit"
                disabled={trackingLoading}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D90479] hover:bg-[#B80366] disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span>{trackingLoading ? 'Searching' : 'Track'}</span>
              </button>
            </form>

            {orders.length > 0 && (
              <div className="text-xs text-slate-500">
                Recent orders:{' '}
                {orders.slice(0, 5).map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setOrderQuery(o.id);
                      setSearchedOrder(o);
                    }}
                    className="mr-2 font-mono font-semibold text-[#D90479] hover:underline cursor-pointer"
                  >
                    {o.id}
                  </button>
                ))}
              </div>
            )}

            {searchedOrder === 'not-found' && (
              <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-lg p-3">
                No order found with ID &ldquo;{orderQuery}&rdquo;. Try <span className="font-mono font-semibold">ST-1042</span>.
              </p>
            )}

            {searchedOrder && searchedOrder !== 'not-found' && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-slate-900">{searchedOrder.id}</span>
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-md">
                    {searchedOrder.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Placed {searchedOrder.createdAt} · Delivering to {searchedOrder.address}, {searchedOrder.city}
                </p>
                {searchedOrder.promoCode && (searchedOrder.promoDiscount ?? 0) > 0 && (
                  <div className="flex justify-between text-xs text-emerald-700 font-semibold">
                    <span>Promo Applied ({searchedOrder.promoCode})</span>
                    <span className="tabular-nums">
                      -৳{(searchedOrder.promoDiscount ?? 0).toLocaleString()}
                    </span>
                  </div>
                )}
                <div className="border-t border-slate-200 pt-2 flex justify-between font-semibold text-slate-900">
                  <span>Order Total</span>
                  <span className="tabular-nums">৳{searchedOrder.total.toLocaleString()}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {activeModal === 'auth' && (
          <div className="space-y-5">
            <div className="flex items-center gap-2.5">
              <UserCheck className="w-5 h-5 text-[#D90479]" />
              <h2 className="text-xl font-bold text-slate-900">
                {user ? 'Your Account' : `Sign in to ${settings.shopName}`}
              </h2>
            </div>

            {user ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut();
                      onClose();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-300 hover:bg-white text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Recent Orders ({orders.length})
                  </h3>
                  {orders.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3">No orders placed yet.</p>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                      {orders.slice(0, 4).map((o) => (
                        <div key={o.id} className="px-3.5 py-2.5 flex items-center justify-between text-xs bg-white">
                          <div>
                            <p className="font-mono font-bold text-slate-900">{o.id}</p>
                            <p className="text-[11px] text-slate-500">{o.createdAt} · {o.status}</p>
                          </div>
                          <span className="font-bold text-slate-900 tabular-nums">
                            ৳{o.total.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-slate-600 leading-relaxed">
                  Sign in with your Google account to save your wishlist, sync your shopping cart across devices, and keep track of your orders.
                </p>

                {authError && (
                  <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                    {authError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={authLoading}
                  className="w-full py-3 px-4 bg-white hover:bg-slate-50 border border-slate-300 text-slate-900 text-sm font-semibold rounded-xl shadow-xs flex items-center justify-center gap-3 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span>{authLoading ? 'Signing in with Google...' : 'Continue with Google'}</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

