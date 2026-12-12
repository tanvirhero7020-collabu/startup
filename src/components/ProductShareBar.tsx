import React, {useEffect, useState} from 'react';
import {Check, Copy, Link2, Share2, X} from 'lucide-react';
import {Product} from '../types/store';
import {ProductVisual} from './ProductVisual';

export function buildProductShareUrl(product: Product): string {
  if (typeof window === 'undefined') return '';
  const url = new URL(window.location.origin + window.location.pathname);
  url.searchParams.set('product', product.id);
  return url.toString();
}

export function buildProductShareText(product: Product, shopName: string): string {
  const discountNote =
    product.discountPercent && product.discountPercent > 0
      ? ` (${product.discountPercent}% OFF)`
      : '';
  return `Check out ${product.name} at ${shopName} for ৳${product.price.toLocaleString()}${discountNote}!`;
}

async function copyTextSafe(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const el = document.createElement('textarea');
    el.value = text;
    el.setAttribute('readonly', '');
    el.style.position = 'fixed';
    el.style.opacity = '0';
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

interface SocialLinksGridProps {
  product: Product;
  shopName: string;
  compact?: boolean;
  onCopied?: (product: Product) => void;
}

export const ProductShareLinks: React.FC<SocialLinksGridProps> = ({
  product,
  shopName,
  compact = false,
  onCopied,
}) => {
  const [copied, setCopied] = useState(false);
  const shareUrl = buildProductShareUrl(product);
  const shareText = buildProductShareText(product, shopName);
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(shareText);
  const encodedCombined = encodeURIComponent(`${shareText} ${shareUrl}`);

  const canNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2200);
    return () => clearTimeout(t);
  }, [copied]);

  const handleCopy = async () => {
    const ok = await copyTextSafe(shareUrl);
    if (ok) {
      setCopied(true);
      onCopied?.(product);
    }
  };

  const handleNativeShare = async () => {
    if (!canNativeShare) return;
    try {
      await navigator.share({
        title: `${product.name} — ${shopName}`,
        text: shareText,
        url: shareUrl,
      });
    } catch {
      // User dismissed native share sheet
    }
  };

  const platforms = [
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedText}`,
      bg: 'bg-[#1877F2] hover:bg-[#1465D1] text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
          <path d="M22 12.07C22 6.48 17.52 2 12 2S2 6.48 2 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H7.9v-2.9h2.54V9.85c0-2.51 1.49-3.89 3.78-3.89 1.09 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.44 2.9h-2.34V22c4.78-.75 8.44-4.91 8.44-9.93z" />
        </svg>
      ),
    },
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodedCombined}`,
      bg: 'bg-[#25D366] hover:bg-[#1FB858] text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
          <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.26-1.38c1.45.79 3.08 1.21 4.78 1.21 5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2zm5.77 14.01c-.24.68-1.41 1.3-1.95 1.38-.51.08-1.15.11-1.86-.12-.44-.14-1-.33-1.72-.64-3.02-1.3-4.99-4.34-5.14-4.54-.15-.2-1.23-1.63-1.23-3.11 0-1.48.78-2.21 1.05-2.51.28-.3.6-.38.8-.38h.58c.19 0 .44-.07.69.52.25.6.85 2.08.93 2.23.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.61.18.3.79 1.3 1.7 2.11 1.17 1.04 2.15 1.36 2.45 1.51.3.15.48.13.66-.08.18-.2.75-.88.95-1.18.2-.3.4-.25.68-.15.28.1 1.76.83 2.06.98.3.15.5.22.58.35.07.13.07.75-.17 1.43z" />
        </svg>
      ),
    },
    {
      name: 'X',
      href: `https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`,
      bg: 'bg-slate-900 hover:bg-slate-800 text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      name: 'Telegram',
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
      bg: 'bg-[#229ED9] hover:bg-[#1B89BE] text-white',
      icon: (
        <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true">
          <path d="M9.78 18.65l.28-4.23 7.68-6.92c.34-.31-.07-.46-.52-.19L7.74 13.3 3.64 12c-.88-.25-.89-.86.2-1.3l15.97-6.16c.73-.33 1.43.18 1.15 1.3l-2.72 12.81c-.19.91-.74 1.13-1.5.71L12.6 16.3l-1.99 1.93c-.23.23-.42.42-.83.42z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-2.5">
      <div className={`grid ${compact ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'} gap-2`}>
        {platforms.map((platform) => (
          <a
            key={platform.name}
            href={platform.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-semibold transition-colors ${platform.bg}`}
          >
            {platform.icon}
            <span>{platform.name}</span>
          </a>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="flex-1 min-w-0 flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5">
          <Link2 className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
          <input
            type="text"
            readOnly
            value={shareUrl}
            aria-label="Shareable product link"
            onFocus={(e) => e.currentTarget.select()}
            className="w-full bg-transparent text-base sm:text-xs text-slate-600 font-mono focus:outline-none truncate"
          />
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors shrink-0 cursor-pointer ${
            copied
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-white border-slate-300 hover:border-[#D90479] text-slate-800'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy Link</span>
            </>
          )}
        </button>

        {canNativeShare && (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#0D2B4E] hover:bg-[#D90479] text-white transition-colors shrink-0 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>More Apps</span>
          </button>
        )}
      </div>
    </div>
  );
};

interface ProductShareModalProps {
  product: Product | null;
  shopName: string;
  onClose: () => void;
  onCopied?: (product: Product) => void;
}

export const ProductShareModal: React.FC<ProductShareModalProps> = ({
  product,
  shopName,
  onClose,
  onCopied,
}) => {
  useEffect(() => {
    if (!product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, onClose]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-2xl sm:rounded-2xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 sm:px-5 py-3.5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-lg bg-[#D90479]/10 text-[#D90479] flex items-center justify-center">
              <Share2 className="w-4 h-4" aria-hidden="true" />
            </span>
            <h2 id="share-modal-title" className="text-sm sm:text-base font-bold text-slate-900">
              Share Product on Social Media
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-slate-600 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3">
            <div className="w-14 h-14 rounded-lg bg-white border border-slate-200 shrink-0 overflow-hidden p-1 flex items-center justify-center">
              <ProductVisual
                imageSrc={product.imageSrc}
                visualVariant={product.visualVariant}
                alt={product.name}
                compact
                className="object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs text-slate-500 truncate">
                {product.brand} · {product.sku}
              </p>
              <h3 className="text-sm font-bold text-slate-900 line-clamp-1">{product.name}</h3>
              <div className="flex items-baseline gap-2 mt-0.5">
                <span className="text-sm font-extrabold text-[#D90479] tabular-nums">
                  ৳{product.price.toLocaleString()}
                </span>
                {Boolean(product.originalPrice && product.originalPrice > product.price) && (
                  <span className="text-xs text-slate-400 line-through tabular-nums">
                    ৳{product.originalPrice?.toLocaleString()}
                  </span>
                )}
              </div>
            </div>
          </div>

          <ProductShareLinks
            product={product}
            shopName={shopName}
            onCopied={onCopied}
          />
        </div>
      </div>
    </div>
  );
};
