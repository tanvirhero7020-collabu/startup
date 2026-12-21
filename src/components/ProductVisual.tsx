import React, {useEffect, useState} from 'react';
import {Package} from 'lucide-react';
import {VisualVariant} from '../types/store';

interface ProductVisualProps {
  imageSrc?: string;
  visualVariant?: VisualVariant;
  alt: string;
  className?: string;
  compact?: boolean;
}

function StudioIllustration({variant, compact}: {variant: VisualVariant; compact?: boolean}) {
  const pad = compact ? 'p-2' : 'p-4';

  switch (variant) {
    case 'almonds':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="150" rx="46" ry="7" fill="#E2E8F0" />
          {/* Kraft tied cap */}
          <path d="M56 36 C56 26 124 26 124 36 L130 58 L50 58 Z" fill="#C69C6D" stroke="#9A7145" strokeWidth="1.5" />
          <path d="M52 54 L128 54" stroke="#78350F" strokeWidth="3" />
          {/* Clear glass jar body */}
          <rect x="48" y="56" width="84" height="90" rx="12" fill="#FEF3C7" stroke="#CBD5E1" strokeWidth="2" />
          {/* Almonds inside jar */}
          <ellipse cx="70" cy="76" rx="10" ry="6" transform="rotate(20 70 76)" fill="#92400E" />
          <ellipse cx="92" cy="74" rx="11" ry="6" transform="rotate(-15 92 74)" fill="#78350F" />
          <ellipse cx="112" cy="78" rx="10" ry="6" transform="rotate(35 112 78)" fill="#B45309" />
          <ellipse cx="66" cy="94" rx="11" ry="6" transform="rotate(-25 66 94)" fill="#78350F" />
          <ellipse cx="114" cy="96" rx="10" ry="6" transform="rotate(-10 114 96)" fill="#92400E" />
          <ellipse cx="68" cy="116" rx="11" ry="6" transform="rotate(15 68 116)" fill="#B45309" />
          <ellipse cx="90" cy="126" rx="11" ry="6" transform="rotate(-8 90 126)" fill="#78350F" />
          <ellipse cx="112" cy="120" rx="10" ry="6" transform="rotate(24 112 120)" fill="#92400E" />
          {/* Organic Green Label */}
          <rect x="60" y="82" width="60" height="40" rx="6" fill="#4D7C0F" />
          <text x="90" y="99" textAnchor="middle" fontSize="9" fontWeight="800" fill="#FFFFFF">ORGANIC</text>
          <text x="90" y="112" textAnchor="middle" fontSize="8" fontWeight="600" fill="#ECFCCB">ALMONDS</text>
        </svg>
      );

    case 'badminton':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <defs>
            <linearGradient id="bagGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0F2D52" />
            </linearGradient>
          </defs>
          <path d="M98 22 C122 22 138 38 134 65 L122 152 C121 158 115 162 108 162 L92 162 C85 162 81 157 81 150 L84 55 C84 34 88 22 98 22 Z" fill="url(#bagGrad)" />
          <path d="M94 52 L120 52 L114 138 L92 138 Z" fill="#FFFFFF" opacity="0.16" />
          <rect x="96" y="72" width="18" height="36" rx="4" fill="#FFFFFF" opacity="0.9" />
          <text x="105" y="94" textAnchor="middle" fontSize="9" fontWeight="700" fill="#0F2D52">316</text>
          <line x1="66" y1="92" x2="128" y2="160" stroke="#1E293B" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="118" y1="149" x2="132" y2="164" stroke="#D90479" strokeWidth="7" strokeLinecap="round" />
          <ellipse cx="52" cy="70" rx="26" ry="33" transform="rotate(-38 52 70)" fill="#FFFFFF" stroke="#0F172A" strokeWidth="4" />
          <ellipse cx="52" cy="70" rx="22" ry="29" transform="rotate(-38 52 70)" fill="none" stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="34" y1="54" x2="70" y2="86" stroke="#94A3B8" strokeWidth="0.9" />
          <line x1="40" y1="46" x2="76" y2="78" stroke="#94A3B8" strokeWidth="0.9" />
          <line x1="28" y1="64" x2="64" y2="96" stroke="#94A3B8" strokeWidth="0.9" />
          <line x1="38" y1="88" x2="66" y2="52" stroke="#94A3B8" strokeWidth="0.9" />
          <line x1="46" y1="94" x2="74" y2="58" stroke="#94A3B8" strokeWidth="0.9" />
        </svg>
      );

    case 'dates':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <defs>
            <linearGradient id="bowlGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#B46934" />
              <stop offset="100%" stopColor="#6D3816" />
            </linearGradient>
          </defs>
          <ellipse cx="90" cy="146" rx="48" ry="8" fill="#E2E8F0" />
          <ellipse cx="70" cy="78" rx="14" ry="8" transform="rotate(-18 70 78)" fill="#3F1D0B" />
          <ellipse cx="92" cy="72" rx="15" ry="9" transform="rotate(8 92 72)" fill="#4A220D" />
          <ellipse cx="112" cy="80" rx="14" ry="8" transform="rotate(22 112 80)" fill="#361708" />
          <ellipse cx="62" cy="88" rx="15" ry="9" transform="rotate(10 62 88)" fill="#522610" />
          <ellipse cx="84" cy="86" rx="16" ry="9" transform="rotate(-8 84 86)" fill="#2F1306" />
          <ellipse cx="106" cy="90" rx="15" ry="9" transform="rotate(14 106 90)" fill="#4A220D" />
          <ellipse cx="75" cy="94" rx="15" ry="8" transform="rotate(6 75 94)" fill="#5A2B12" />
          <ellipse cx="97" cy="96" rx="14" ry="8" transform="rotate(-12 97 96)" fill="#381808" />
          <ellipse cx="89" cy="70" rx="6" ry="2" fill="#8C4B27" opacity="0.65" />
          <ellipse cx="81" cy="84" rx="5" ry="1.8" fill="#8C4B27" opacity="0.55" />
          <path d="M34 94 C34 132 58 148 90 148 C122 148 146 132 146 94 Z" fill="url(#bowlGrad)" />
          <ellipse cx="90" cy="94" rx="56" ry="10" fill="none" stroke="#D18A54" strokeWidth="2.5" />
          <path d="M52 116 Q90 128 128 116" fill="none" stroke="#8C4A1F" strokeWidth="2" opacity="0.55" />
        </svg>
      );

    case 'loafers':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="64" cy="146" rx="26" ry="7" fill="#E2E8F0" />
          <ellipse cx="118" cy="146" rx="26" ry="7" fill="#E2E8F0" />
          <path d="M44 42 C44 30 78 30 80 46 L82 118 C82 136 74 146 62 146 C50 146 42 136 42 118 Z" fill="#C49A74" stroke="#8C6444" strokeWidth="1.5" />
          <path d="M48 48 C48 40 74 40 74 52 L73 84 C73 92 68 96 61 96 C54 96 49 92 49 84 Z" fill="#3D2616" />
          <path d="M51 54 C51 47 71 47 71 56 L70 84 C70 90 66 93 61 93 C56 93 52 90 52 84 Z" fill="#E9D8C6" />
          <path d="M46 112 Q62 122 78 112" fill="none" stroke="#9D724E" strokeWidth="1.5" strokeDasharray="2 2" />
          <path d="M100 42 C100 30 134 30 136 46 L138 118 C138 136 130 146 118 146 C106 146 98 136 98 118 Z" fill="#C49A74" stroke="#8C6444" strokeWidth="1.5" />
          <path d="M104 48 C104 40 130 40 130 52 L129 84 C129 92 124 96 117 96 C110 96 105 92 105 84 Z" fill="#3D2616" />
          <path d="M107 54 C107 47 127 47 127 56 L126 84 C126 90 122 93 117 93 C112 93 108 90 108 84 Z" fill="#E9D8C6" />
          <path d="M102 112 Q118 122 134 112" fill="none" stroke="#9D724E" strokeWidth="1.5" strokeDasharray="2 2" />
        </svg>
      );

    case 'handbag':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="148" rx="52" ry="8" fill="#E2E8F0" />
          <path d="M64 66 C64 38 116 38 116 66" fill="none" stroke="#5A3320" strokeWidth="8" strokeLinecap="round" />
          <path d="M42 70 L138 70 L146 136 C147 142 142 146 135 146 L45 146 C38 146 33 142 34 136 Z" fill="#6F3E27" />
          <path d="M42 70 L138 70 L132 98 C130 105 124 109 116 109 L64 109 C56 109 50 105 48 98 Z" fill="#854D32" />
          <rect x="82" y="102" width="16" height="14" rx="3" fill="#D4AF37" />
          <circle cx="90" cy="109" r="3" fill="#7A5A11" />
        </svg>
      );

    case 'cream-jar':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="144" rx="46" ry="7" fill="#E2E8F0" />
          <rect x="44" y="78" width="92" height="60" rx="10" fill="#F1F5F9" stroke="#CBD5E1" strokeWidth="2" />
          <rect x="44" y="88" width="92" height="44" fill="#E2E8F0" opacity="0.55" />
          <rect x="42" y="54" width="96" height="26" rx="6" fill="#D1D5DB" stroke="#9CA3AF" strokeWidth="1.5" />
          <rect x="52" y="57" width="18" height="20" rx="2" fill="#FFFFFF" opacity="0.45" />
          <rect x="64" y="98" width="52" height="22" rx="3" fill="#FFFFFF" />
          <line x1="72" y1="106" x2="108" y2="106" stroke="#0F2D52" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="78" y1="113" x2="102" y2="113" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'wall-connector':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="150" rx="44" ry="7" fill="#E2E8F0" />
          <rect x="52" y="34" width="76" height="106" rx="14" fill="#1E293B" />
          <rect x="58" y="40" width="64" height="94" rx="10" fill="#334155" />
          <rect x="74" y="56" width="32" height="10" rx="5" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
          <rect x="74" y="76" width="32" height="10" rx="5" fill="#0F172A" stroke="#64748B" strokeWidth="1.5" />
          <rect x="70" y="96" width="40" height="14" rx="3" fill="#0F172A" stroke="#D90479" strokeWidth="1.5" />
          <text x="90" y="128" textAnchor="middle" fontSize="10" fontWeight="700" fill="#E2E8F0">65W GaN</text>
        </svg>
      );

    case 'dumbbells':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="146" rx="58" ry="8" fill="#E2E8F0" />
          <g transform="translate(10,-14) rotate(-18 90 90)">
            <rect x="58" y="83" width="64" height="14" rx="3" fill="#94A3B8" />
            <polygon points="34,64 58,64 62,116 30,116" fill="#1E293B" />
            <polygon points="122,64 146,64 150,116 118,116" fill="#1E293B" />
          </g>
          <g transform="translate(0,16) rotate(12 90 90)">
            <rect x="56" y="83" width="68" height="14" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1" />
            <rect x="30" y="62" width="28" height="56" rx="7" fill="#0F172A" />
            <rect x="122" y="62" width="28" height="56" rx="7" fill="#0F172A" />
            <rect x="36" y="68" width="16" height="44" rx="4" fill="#334155" />
            <rect x="128" y="68" width="16" height="44" rx="4" fill="#334155" />
          </g>
        </svg>
      );

    case 'grocery':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="148" rx="46" ry="7" fill="#E2E8F0" />
          <circle cx="70" cy="64" r="16" fill="#EF4444" />
          <circle cx="96" cy="56" r="18" fill="#22C55E" />
          <circle cx="116" cy="68" r="14" fill="#F59E0B" />
          <path d="M58 68 C52 44 68 38 76 58 Z" fill="#15803D" />
          <path d="M46 72 L134 72 L126 144 L54 144 Z" fill="#16A34A" />
          <path d="M52 72 L128 72 L124 88 L56 88 Z" fill="#15803D" />
          <path d="M72 72 C72 52 108 52 108 72" fill="none" stroke="#166534" strokeWidth="4" />
        </svg>
      );

    case 'supplement':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="148" rx="46" ry="7" fill="#E2E8F0" />
          <rect x="52" y="54" width="76" height="90" rx="12" fill="#E7D8C5" stroke="#C5B097" strokeWidth="1.5" />
          <rect x="58" y="34" width="64" height="22" rx="6" fill="#1E293B" />
          <rect x="52" y="72" width="76" height="54" fill="#FFFFFF" />
          <text x="90" y="96" textAnchor="middle" fontSize="11" fontWeight="800" fill="#0F2D52">PURE</text>
          <text x="90" y="110" textAnchor="middle" fontSize="9" fontWeight="600" fill="#D90479">NUTRITION</text>
        </svg>
      );

    case 'cabinet':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="148" rx="54" ry="7" fill="#E2E8F0" />
          <line x1="48" y1="126" x2="42" y2="146" stroke="#5A331C" strokeWidth="6" strokeLinecap="round" />
          <line x1="132" y1="126" x2="138" y2="146" stroke="#5A331C" strokeWidth="6" strokeLinecap="round" />
          <rect x="34" y="48" width="112" height="80" rx="4" fill="#8B5232" />
          <rect x="42" y="56" width="96" height="20" rx="2" fill="#A1633E" />
          <rect x="42" y="80" width="96" height="20" rx="2" fill="#A1633E" />
          <rect x="42" y="104" width="96" height="18" rx="2" fill="#A1633E" />
          <circle cx="90" cy="66" r="2.5" fill="#FDE68A" />
          <circle cx="90" cy="90" r="2.5" fill="#FDE68A" />
          <circle cx="90" cy="113" r="2.5" fill="#FDE68A" />
        </svg>
      );

    case 'kitchen-board':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="150" rx="48" ry="7" fill="#E2E8F0" />
          {/* Wooden cutting board */}
          <path d="M54 32 C46 32 42 38 44 46 L52 60 C44 68 42 84 44 128 C45 140 54 146 84 146 C114 146 122 140 122 126 L122 72 C122 60 112 52 94 52 L68 52 L60 36 C58 33 56 32 54 32 Z" fill="#D8A46F" stroke="#B67E47" strokeWidth="2" />
          <circle cx="53" cy="41" r="3.5" fill="#FFFFFF" />
          {/* Folded polka-dot kitchen cloth */}
          <rect x="64" y="64" width="66" height="72" rx="10" fill="#CBD5E1" stroke="#94A3B8" strokeWidth="1.5" />
          <circle cx="80" cy="82" r="3" fill="#FFFFFF" />
          <circle cx="102" cy="82" r="3" fill="#FFFFFF" />
          <circle cx="118" cy="96" r="3" fill="#FFFFFF" />
          <circle cx="76" cy="108" r="3" fill="#FFFFFF" />
          <circle cx="96" cy="116" r="3" fill="#FFFFFF" />
          <circle cx="116" cy="124" r="3" fill="#FFFFFF" />
          {/* Wooden spoon & spatula */}
          <rect x="94" y="52" width="8" height="90" rx="4" transform="rotate(-12 98 97)" fill="#EAB880" stroke="#C68D53" strokeWidth="1.2" />
          <ellipse cx="90" cy="46" rx="10" ry="15" transform="rotate(-12 90 46)" fill="#EAB880" stroke="#C68D53" strokeWidth="1.2" />
          <rect x="118" y="56" width="8" height="86" rx="4" transform="rotate(14 122 99)" fill="#F3C794" stroke="#C68D53" strokeWidth="1.2" />
          <path d="M116 32 L134 32 L131 62 L119 62 Z" transform="rotate(14 125 47)" fill="#F3C794" stroke="#C68D53" strokeWidth="1.2" />
        </svg>
      );

    case 'leather-belt':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="144" rx="54" ry="8" fill="#E2E8F0" />
          {/* Outer coiled brown leather strap */}
          <ellipse cx="88" cy="92" rx="52" ry="38" fill="#7C3F23" stroke="#532713" strokeWidth="2" />
          <ellipse cx="88" cy="86" rx="42" ry="28" fill="#9A5330" stroke="#532713" strokeWidth="1.5" />
          <ellipse cx="88" cy="86" rx="28" ry="18" fill="#FFFFFF" stroke="#6B341B" strokeWidth="2" />
          {/* Belt front flap & holes */}
          <path d="M40 94 C44 124 78 134 128 122 L132 104 C92 116 54 108 44 82 Z" fill="#8B4829" stroke="#532713" strokeWidth="1.5" />
          <circle cx="62" cy="110" r="2" fill="#3B1A0C" />
          <circle cx="74" cy="114" r="2" fill="#3B1A0C" />
          <circle cx="86" cy="116" r="2" fill="#3B1A0C" />
          {/* Brushed metal buckle */}
          <rect x="114" y="88" width="32" height="32" rx="5" fill="none" stroke="#334155" strokeWidth="6" />
          <line x1="128" y1="104" x2="146" y2="104" stroke="#475569" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'baby-bottle':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="154" rx="34" ry="6" fill="#E2E8F0" />
          {/* Silicone nipple */}
          <path d="M81 36 C81 24 99 24 99 36 L104 54 L76 54 Z" fill="#FBBF24" stroke="#D97706" strokeWidth="1.2" />
          {/* Sky-blue collar ring */}
          <rect x="66" y="52" width="48" height="14" rx="6" fill="#60A5FA" stroke="#2563EB" strokeWidth="1.5" />
          {/* Clear bottle body */}
          <rect x="64" y="66" width="52" height="84" rx="12" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2.5" />
          {/* Milk inside */}
          <rect x="67" y="92" width="46" height="55" rx="9" fill="#E2E8F0" opacity="0.7" />
          {/* Measurement ticks */}
          <line x1="84" y1="80" x2="96" y2="80" stroke="#64748B" strokeWidth="1.5" />
          <line x1="84" y1="92" x2="98" y2="92" stroke="#64748B" strokeWidth="1.5" />
          <line x1="84" y1="104" x2="96" y2="104" stroke="#64748B" strokeWidth="1.5" />
          <line x1="84" y1="116" x2="98" y2="116" stroke="#64748B" strokeWidth="1.5" />
          <line x1="84" y1="128" x2="96" y2="128" stroke="#64748B" strokeWidth="1.5" />
        </svg>
      );

    case 'soccer-ball':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="148" rx="46" ry="7" fill="#E2E8F0" />
          <circle cx="90" cy="88" r="54" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
          {/* Center pentagon */}
          <polygon points="90,64 112,80 104,106 76,106 68,80" fill="#1E293B" />
          {/* Outer pentagon accents */}
          <polygon points="90,34 106,42 100,52 80,52 74,42" fill="#1E293B" />
          <polygon points="44,72 56,68 58,86 44,92 38,82" fill="#1E293B" />
          <polygon points="136,72 142,82 136,92 122,86 124,68" fill="#1E293B" />
          <polygon points="62,124 76,120 82,134 66,138 56,132" fill="#1E293B" />
          <polygon points="118,124 124,132 114,138 98,134 104,120" fill="#1E293B" />
          {/* Seams */}
          <line x1="90" y1="64" x2="90" y2="52" stroke="#475569" strokeWidth="1.8" />
          <line x1="68" y1="80" x2="58" y2="82" stroke="#475569" strokeWidth="1.8" />
          <line x1="112" y1="80" x2="122" y2="82" stroke="#475569" strokeWidth="1.8" />
          <line x1="76" y1="106" x2="72" y2="122" stroke="#475569" strokeWidth="1.8" />
          <line x1="104" y1="106" x2="108" y2="122" stroke="#475569" strokeWidth="1.8" />
        </svg>
      );

    case 'plush-toy':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="148" rx="46" ry="7" fill="#E2E8F0" />
          {/* Ears */}
          <ellipse cx="54" cy="64" rx="18" ry="10" transform="rotate(-25 54 64)" fill="#D6C3A5" stroke="#B69F7D" strokeWidth="1.5" />
          <ellipse cx="126" cy="64" rx="18" ry="10" transform="rotate(25 126 64)" fill="#D6C3A5" stroke="#B69F7D" strokeWidth="1.5" />
          {/* Plush body */}
          <ellipse cx="90" cy="116" rx="34" ry="30" fill="#EFE4D2" stroke="#D6C3A5" strokeWidth="2" />
          {/* Arms & Feet */}
          <ellipse cx="56" cy="108" rx="11" ry="16" transform="rotate(22 56 108)" fill="#E7D7BE" stroke="#C5B090" strokeWidth="1.5" />
          <ellipse cx="124" cy="108" rx="11" ry="16" transform="rotate(-22 124 108)" fill="#E7D7BE" stroke="#C5B090" strokeWidth="1.5" />
          <ellipse cx="64" cy="138" rx="13" ry="10" fill="#D6C3A5" />
          <ellipse cx="116" cy="138" rx="13" ry="10" fill="#D6C3A5" />
          {/* Head */}
          <circle cx="90" cy="66" r="28" fill="#F5EBDC" stroke="#D6C3A5" strokeWidth="2" />
          <circle cx="80" cy="62" r="3" fill="#1E293B" />
          <circle cx="100" cy="62" r="3" fill="#1E293B" />
          <path d="M84 74 Q90 80 96 74" fill="none" stroke="#78350F" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );

    case 'pocket-watch':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="148" rx="48" ry="7" fill="#E2E8F0" />
          {/* Open gold cover */}
          <circle cx="66" cy="102" r="34" fill="#D97706" stroke="#92400E" strokeWidth="2.5" />
          <circle cx="66" cy="102" r="28" fill="#F59E0B" opacity="0.55" />
          {/* Top crown & bow */}
          <circle cx="106" cy="40" r="10" fill="none" stroke="#B45309" strokeWidth="4" />
          <rect x="100" y="50" width="12" height="10" rx="2" fill="#D97706" />
          {/* Main gold watch case */}
          <circle cx="106" cy="100" r="40" fill="#F59E0B" stroke="#92400E" strokeWidth="3" />
          <circle cx="106" cy="100" r="32" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.5" />
          {/* Watch hands */}
          <line x1="106" y1="100" x2="106" y2="78" stroke="#1E293B" strokeWidth="3" strokeLinecap="round" />
          <line x1="106" y1="100" x2="122" y2="106" stroke="#1E293B" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="106" cy="100" r="3.5" fill="#92400E" />
        </svg>
      );

    case 'womens-outfit':
      return (
        <svg viewBox="0 0 180 180" className={`w-full h-full ${pad}`} aria-hidden="true">
          <ellipse cx="90" cy="150" rx="52" ry="7" fill="#E2E8F0" />
          {/* Knit sweater */}
          <path d="M40 46 L52 38 L78 38 L90 46 L86 78 L44 78 Z" fill="#9A421D" />
          <rect x="52" y="42" width="26" height="34" rx="3" fill="#B4532A" />
          {/* Pleated blush midi skirt */}
          <path d="M98 38 L128 38 L142 138 L90 138 Z" fill="#E9B8AC" stroke="#D19485" strokeWidth="1.5" />
          <line x1="106" y1="40" x2="102" y2="136" stroke="#D19485" strokeWidth="1.2" />
          <line x1="114" y1="40" x2="114" y2="136" stroke="#D19485" strokeWidth="1.2" />
          <line x1="122" y1="40" x2="128" y2="136" stroke="#D19485" strokeWidth="1.2" />
          {/* Loafers */}
          <ellipse cx="56" cy="126" rx="10" ry="18" fill="#8C5A3C" />
          <ellipse cx="78" cy="126" rx="10" ry="18" fill="#8C5A3C" />
        </svg>
      );

    default:
      return (
        <div className="w-full h-full flex items-center justify-center bg-slate-100 text-slate-400">
          <Package className="w-10 h-10" />
        </div>
      );
  }
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageSrc,
  visualVariant,
  alt,
  className = '',
  compact = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [imageSrc]);

  if (imageSrc && !imgFailed) {
    return (
      <img
        src={imageSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-contain ${className}`}
      />
    );
  }

  if (visualVariant) {
    return <StudioIllustration variant={visualVariant} compact={compact} />;
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 text-slate-400 p-4 text-center">
      <Package className="w-8 h-8 mb-1.5 text-slate-300" />
      <span className="text-xs font-medium text-slate-500 line-clamp-2">{alt}</span>
    </div>
  );
};
