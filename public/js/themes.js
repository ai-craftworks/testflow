/**
 * themes.js — Theme palettes, font/size preferences and instant application.
 *
 * Loaded in <head> on every page so saved preferences are applied before paint
 * (no flash of the default theme). Preferences are stored per browser in
 * localStorage under STORAGE_KEY.
 *
 * Every palette is defined once in light and dark form. Derived tokens (dims,
 * gradients, shadows, contrast colors) are generated here so adding a theme
 * only requires the 18 base colors below.
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'testflow.settings.v1';

  const DEFAULTS = {
    theme: 'testflow',
    mode: 'light',
    fontFamily: 'Inter',
    monoFamily: 'DM Mono',
    baseSize: 15,
    codeSize: 13,
  };

  // Base palette order: bg, soft, surf, raise, bd, bd2, tx, tx2, tx3,
  // accent, accent-2, secondary, green, red, yellow, purple, orange, cyan
  const P = (bg, soft, surf, raise, bd, bd2, tx, tx2, tx3, ac, ac2, sec, green, red, yellow, purple, orange, cyan) =>
    ({ bg, soft, surf, raise, bd, bd2, tx, tx2, tx3, ac, ac2, sec, green, red, yellow, purple, orange, cyan });

  const THEMES = [
    {
      id: 'testflow',
      name: 'TestFlow',
      variants: {
        light: P('#f4f6fb', '#ebeff7', '#ffffff', '#ffffff', '#dfe4ef', '#e9edf5', '#1a1d2b', '#4b556b', '#7b849c', '#16115e', '#4f46e5', '#64748b', '#059669', '#dc2626', '#b45309', '#7c3aed', '#ea580c', '#0891b2'),
        dark: P('#0f1220', '#171b2e', '#1a1f33', '#212740', '#2b3350', '#232a44', '#e8ecf8', '#aab3cc', '#7b849c', '#7c8cff', '#5b6cf0', '#8b95ad', '#34d399', '#f87171', '#fbbf24', '#a78bfa', '#fb923c', '#38bdf8'),
      },
    },
    {
      id: 'one-dark-pro',
      name: 'One Dark Pro',
      variants: {
        light: P('#fafafa', '#f0f0f0', '#ffffff', '#ffffff', '#e5e5e6', '#ededed', '#383a42', '#696c77', '#a0a1a7', '#4078f2', '#526fff', '#696c77', '#50a14f', '#e45649', '#c18401', '#a626a4', '#d75f00', '#0184bc'),
        dark: P('#282c34', '#21252b', '#2c313a', '#333842', '#3e4451', '#353b45', '#abb2bf', '#8b93a1', '#5c6370', '#61afef', '#528bff', '#7f848e', '#98c379', '#e06c75', '#e5c07b', '#c678dd', '#d19a66', '#56b6c2'),
      },
    },
    {
      id: 'bluloco',
      name: 'Bluloco',
      variants: {
        light: P('#f9f9f9', '#eef1f5', '#ffffff', '#ffffff', '#dde1e7', '#e8ebef', '#2d333b', '#5b6573', '#8a94a3', '#2f6fed', '#6a5cff', '#5b6573', '#2f9e44', '#d9485f', '#b7791f', '#8b5cf6', '#d97706', '#0e8a9a'),
        dark: P('#16181d', '#1d2026', '#21242b', '#282c34', '#32363f', '#2a2e36', '#dfe3ea', '#a2aab8', '#6d7583', '#4c9aff', '#7a6bff', '#8892a0', '#4ec9a0', '#ff6b81', '#f2c14e', '#b18cff', '#ff9f43', '#3bc9db'),
      },
    },
    {
      id: 'github',
      name: 'GitHub',
      variants: {
        light: P('#ffffff', '#f6f8fa', '#ffffff', '#ffffff', '#d0d7de', '#eaeef2', '#1f2328', '#59636e', '#818b98', '#0969da', '#218bff', '#59636e', '#1a7f37', '#cf222e', '#9a6700', '#8250df', '#bc4c00', '#1b7c83'),
        dark: P('#0d1117', '#10151c', '#161b22', '#21262d', '#30363d', '#21262d', '#e6edf3', '#9198a1', '#6e7681', '#4493f8', '#58a6ff', '#8b949e', '#3fb950', '#f85149', '#d29922', '#bc8cff', '#ffa657', '#39c5cf'),
      },
    },
    {
      id: 'medium',
      name: 'Medium',
      variants: {
        light: P('#f2f3f5', '#e8eaed', '#fcfcfd', '#ffffff', '#d9dce1', '#e7e9ed', '#242424', '#5f6368', '#868b93', '#091413', '#1b4d42', '#5f6368', '#1a8917', '#c92a2a', '#b45309', '#6d28d9', '#c2410c', '#0e7490'),
        dark: P('#121212', '#1a1a1a', '#1a1a1a', '#242424', '#333333', '#292929', '#f2f2f2', '#b3b3b3', '#8a8a8a', '#6cc7b4', '#4fb3a0', '#9a9a9a', '#4ade80', '#f87171', '#fbbf24', '#c084fc', '#fb923c', '#38bdf8'),
      },
    },
    {
      id: 'dracula',
      name: 'Dracula',
      variants: {
        light: P('#f8f8f2', '#efeff4', '#ffffff', '#ffffff', '#e2e2e8', '#ececf1', '#282a36', '#555769', '#858898', '#7c3aed', '#d63384', '#6272a4', '#2f9e44', '#d7263d', '#b58900', '#7c3aed', '#e8590c', '#0e8a9a'),
        dark: P('#282a36', '#21222c', '#2b2e3b', '#343746', '#44475a', '#3a3d4d', '#f8f8f2', '#bdc0d0', '#7b7f93', '#bd93f9', '#ff79c6', '#6272a4', '#50fa7b', '#ff5555', '#f1fa8c', '#bd93f9', '#ffb86c', '#8be9fd'),
      },
    },
    {
      id: 'nord',
      name: 'Nord',
      variants: {
        light: P('#f2f4f8', '#e9edf4', '#ffffff', '#ffffff', '#d8dee9', '#e5e9f0', '#2e3440', '#4c566a', '#7b8494', '#5e81ac', '#81a1c1', '#4c566a', '#2e7d5b', '#bf616a', '#a07800', '#8f6bb8', '#b45f2e', '#2e8b9e'),
        dark: P('#2e3440', '#292e39', '#333945', '#3b4252', '#434c5e', '#3b4252', '#eceff4', '#d8dee9', '#8f9bab', '#88c0d0', '#81a1c1', '#81a1c1', '#a3be8c', '#bf616a', '#ebcb8b', '#b48ead', '#d08770', '#8fbcbb'),
      },
    },
    {
      id: 'solarized',
      name: 'Solarized',
      variants: {
        light: P('#fdf6e3', '#eee8d5', '#fffbf0', '#fffdf7', '#ded8c4', '#e8e2cf', '#073642', '#586e75', '#839496', '#268bd2', '#2aa198', '#657b83', '#859900', '#dc322f', '#b58900', '#6c71c4', '#cb4b16', '#2aa198'),
        dark: P('#002b36', '#00252e', '#073642', '#0b3d4a', '#0f4b5a', '#0a3f4c', '#eee8d5', '#93a1a1', '#657b83', '#268bd2', '#2aa198', '#839496', '#859900', '#dc322f', '#b58900', '#6c71c4', '#cb4b16', '#2aa198'),
      },
    },
    {
      id: 'monokai',
      name: 'Monokai',
      variants: {
        light: P('#f8f8f2', '#efeee8', '#ffffff', '#ffffff', '#e0dfd6', '#ebeae2', '#272822', '#5f6057', '#8f9087', '#b4185a', '#7c3aed', '#75715e', '#4e9a06', '#d7263d', '#a67f00', '#7c3aed', '#d97706', '#0e8a9a'),
        dark: P('#272822', '#1e1f1c', '#2d2e27', '#34352c', '#49483e', '#3e3d35', '#f8f8f2', '#cfcfc2', '#90908a', '#f92672', '#66d9ef', '#75715e', '#a6e22e', '#f92672', '#e6db74', '#ae81ff', '#fd971f', '#66d9ef'),
      },
    },
    {
      id: 'gruvbox',
      name: 'Gruvbox',
      variants: {
        light: P('#fbf1c7', '#f2e5bc', '#fff9e6', '#fffdf2', '#e0d3a8', '#ebdfb8', '#3c3836', '#665c54', '#928374', '#af3a03', '#b57614', '#7c6f64', '#79740e', '#9d0006', '#b57614', '#8f3f71', '#d65d0e', '#427b58'),
        dark: P('#282828', '#1d2021', '#32302f', '#3c3836', '#504945', '#3c3836', '#ebdbb2', '#d5c4a1', '#a89984', '#fe8019', '#fabd2f', '#a89984', '#b8bb26', '#fb4934', '#fabd2f', '#d3869b', '#fe8019', '#8ec07c'),
      },
    },
    {
      id: 'tokyo-night',
      name: 'Tokyo Night',
      variants: {
        light: P('#f5f6fa', '#e9ebf5', '#ffffff', '#ffffff', '#d5d9e8', '#e3e6f0', '#343b58', '#565f89', '#848cb5', '#34548a', '#5a4a78', '#565f89', '#33635c', '#8c4351', '#8f5e15', '#5a4a78', '#965027', '#166775'),
        dark: P('#1a1b26', '#16161e', '#1f2335', '#24283b', '#2f3549', '#292e42', '#c0caf5', '#a9b1d6', '#565f89', '#7aa2f7', '#bb9af7', '#9aa5ce', '#9ece6a', '#f7768e', '#e0af68', '#bb9af7', '#ff9e64', '#7dcfff'),
      },
    },
    {
      id: 'catppuccin',
      name: 'Catppuccin',
      variants: {
        light: P('#eff1f5', '#e6e9ef', '#ffffff', '#ffffff', '#ccd0da', '#dce0e8', '#4c4f69', '#6c6f85', '#9ca0b0', '#1e66f5', '#8839ef', '#6c6f85', '#40a02b', '#d20f39', '#df8e1d', '#8839ef', '#fe640b', '#179299'),
        dark: P('#1e1e2e', '#181825', '#24273a', '#2a2d3f', '#363a4f', '#2c2f41', '#cdd6f4', '#bac2de', '#7f849c', '#89b4fa', '#cba6f7', '#a6adc8', '#a6e3a1', '#f38ba8', '#f9e2af', '#cba6f7', '#fab387', '#94e2d5'),
      },
    },
    {
      id: 'ayu',
      name: 'Ayu',
      variants: {
        light: P('#fcfcfc', '#f2f4f5', '#ffffff', '#ffffff', '#d9dee3', '#e7eaee', '#2b303b', '#5c6773', '#8a9199', '#d97706', '#e8590c', '#5c6773', '#4d9e4d', '#e5534b', '#c99a00', '#a37acc', '#d97706', '#0e8a9a'),
        dark: P('#1f2430', '#191e2a', '#232834', '#2a3040', '#343b4a', '#2b3241', '#cbccc6', '#a6adc8', '#707a8c', '#ffcc66', '#ff9940', '#8a9199', '#bae67e', '#f28779', '#ffd580', '#d4bfff', '#ff9940', '#95e6cb'),
      },
    },
    {
      id: 'material',
      name: 'Material',
      variants: {
        light: P('#fafafa', '#f0f0f0', '#ffffff', '#ffffff', '#e0e0e0', '#ededed', '#212121', '#616161', '#9e9e9e', '#1976d2', '#00897b', '#616161', '#388e3c', '#d32f2f', '#f57c00', '#7b1fa2', '#ef6c00', '#0097a7'),
        dark: P('#292d3e', '#232635', '#2f3344', '#363a4d', '#3f4458', '#373b4e', '#d0d0e0', '#a6accd', '#676e95', '#82aaff', '#c792ea', '#7c85b0', '#c3e88d', '#ff5370', '#ffcb6b', '#c792ea', '#f78c6c', '#89ddff'),
      },
    },
    {
      id: 'rose-pine',
      name: 'Rosé Pine',
      variants: {
        light: P('#faf4ed', '#f2e9e1', '#fffaf3', '#fffdf8', '#e4dcd4', '#eee6de', '#575279', '#797593', '#9893a5', '#9066a8', '#b4637a', '#797593', '#286983', '#b4637a', '#ea9d34', '#907aa9', '#d7827e', '#56949f'),
        dark: P('#191724', '#15131f', '#1f1d2e', '#26233a', '#403d52', '#312f42', '#e0def4', '#908caa', '#6e6a86', '#ebbcba', '#c4a7e7', '#908caa', '#9ccfd8', '#eb6f92', '#f6c177', '#c4a7e7', '#ea9d34', '#9ccfd8'),
      },
    },
    {
      id: 'everforest',
      name: 'Everforest',
      variants: {
        light: P('#fdf6e3', '#f4f0d9', '#fffbf0', '#fffdf7', '#e0dcc7', '#ebe7d2', '#5c6a72', '#708089', '#939f91', '#6f8f2f', '#35a77c', '#7a8478', '#6f8f2f', '#d64545', '#b8860b', '#b35c9e', '#d97706', '#0e8a7a'),
        dark: P('#2d353b', '#272e33', '#343f44', '#3d484d', '#475258', '#3d484d', '#d3c6aa', '#9da9a0', '#7a8478', '#a7c080', '#83c092', '#859289', '#a7c080', '#e67e80', '#dbbc7f', '#d699b6', '#e69875', '#83c092'),
      },
    },
    {
      id: 'kanagawa',
      name: 'Kanagawa',
      variants: {
        light: P('#f2ecbc', '#e7dfb0', '#fff8e0', '#fffdf0', '#d8d0a0', '#e5ddb0', '#545464', '#6f6f7a', '#8a8a95', '#4d699b', '#b35b79', '#6f6f7a', '#6f894e', '#c84053', '#c4a000', '#8b5e83', '#cc6d00', '#597b75'),
        dark: P('#1f1f28', '#181820', '#2a2a37', '#333340', '#3a3a4a', '#2f2f3d', '#dcd7ba', '#c8c093', '#727169', '#7e9cd8', '#957fb8', '#9c9c9c', '#98bb6c', '#e46876', '#e6c384', '#957fb8', '#ffa066', '#7aa89f'),
      },
    },
    {
      id: 'synthwave-84',
      name: "SynthWave '84",
      variants: {
        light: P('#f7f2ff', '#efe6ff', '#ffffff', '#ffffff', '#e2d5f5', '#eee4fb', '#2a1a4a', '#5a4a7a', '#8a7aa5', '#a9006a', '#7a2ff2', '#6a5a8a', '#0f9d58', '#e0245e', '#b8860b', '#7a2ff2', '#d97706', '#0e8a9a'),
        dark: P('#241b2f', '#1d1528', '#2a2139', '#342b4a', '#463366', '#382a52', '#f8f8f2', '#d4c6f0', '#8a7aa5', '#ff7edb', '#72f1b8', '#848bbd', '#72f1b8', '#fe4450', '#fede5d', '#b893ce', '#ff8b39', '#36f9f6'),
      },
    },
    {
      id: 'night-owl',
      name: 'Night Owl',
      variants: {
        light: P('#fbfbfb', '#f0f0f0', '#ffffff', '#ffffff', '#dcdcdc', '#e8e8e8', '#011627', '#4b6479', '#7a8fa6', '#1f6feb', '#7c3aed', '#5f7e97', '#0e8a5f', '#d3423e', '#b08c00', '#7c3aed', '#d97706', '#0b7285'),
        dark: P('#011627', '#01111d', '#0b2942', '#122d4a', '#1d3b53', '#14324a', '#d6deeb', '#a7b6c2', '#637777', '#82aaff', '#c792ea', '#7fdbca', '#addb67', '#ef5350', '#ffeb95', '#c792ea', '#f78c6c', '#7fdbca'),
      },
    },
    {
      id: 'cobalt2',
      name: 'Cobalt2',
      variants: {
        light: P('#f5f7fa', '#eaeef5', '#ffffff', '#ffffff', '#d5dce8', '#e2e8f2', '#193549', '#4b6378', '#7b91a6', '#a06a00', '#d97706', '#4b6378', '#00875f', '#d7263d', '#a07800', '#7c3aed', '#d97706', '#0e8a9a'),
        dark: P('#193549', '#122b3c', '#1f4662', '#255070', '#2e5b7d', '#26506d', '#e1efff', '#b8d4f0', '#7fa8c9', '#ffc600', '#ff9d00', '#7fa8c9', '#3ad900', '#ff3c41', '#ffc600', '#9d5cff', '#ff9d00', '#00d8ff'),
      },
    },
    {
      id: 'shades-of-purple',
      name: 'Shades of Purple',
      variants: {
        light: P('#f8f5ff', '#f0eaff', '#ffffff', '#ffffff', '#e4d9f7', '#eee6fb', '#2d1b4e', '#5e4a7a', '#8a7aa5', '#7a2ff2', '#c7007d', '#6a5a8a', '#0f9d58', '#d7263d', '#b8860b', '#7a2ff2', '#d97706', '#0e8a9a'),
        dark: P('#1e1e3f', '#161632', '#2a2a55', '#33336a', '#44447a', '#353565', '#f8f8f2', '#d4c6f0', '#8a7aa5', '#9d5cff', '#ff2d95', '#848bbd', '#72f1b8', '#ff2d95', '#fede5d', '#9d5cff', '#ff8b39', '#36f9f6'),
      },
    },
    {
      id: 'vercel',
      name: 'Vercel',
      variants: {
        light: P('#fafafa', '#f2f2f2', '#ffffff', '#ffffff', '#eaeaea', '#f0f0f0', '#000000', '#666666', '#8f8f8f', '#0070f3', '#7928ca', '#666666', '#0f9d58', '#e00000', '#b45309', '#7928ca', '#d97706', '#0891b2'),
        dark: P('#000000', '#0a0a0a', '#111111', '#1a1a1a', '#333333', '#222222', '#ededed', '#a1a1a1', '#666666', '#3291ff', '#ff0080', '#888888', '#50e3c2', '#ff4d4d', '#f5a623', '#b18cff', '#ff9f43', '#50e3c2'),
      },
    },
  ];

  const GENERIC_FAMILIES = new Set(['system-ui', 'sans-serif', 'serif', 'monospace', 'cursive', 'fantasy']);

  function clamp(n, min, max) {
    const value = Number(n);
    return Number.isFinite(value) ? Math.min(max, Math.max(min, Math.round(value))) : min;
  }

  function hexToRgb(hex) {
    let h = String(hex || '').replace('#', '').trim();
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    if (!/^[0-9a-f]{6}$/i.test(h)) return { r: 0, g: 0, b: 0 };
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
    };
  }

  function rgba(hex, alpha) {
    const { r, g, b } = hexToRgb(hex);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function luminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const channel = (v) => {
      const c = v / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
  }

  // Pick the label color whose worst-case contrast across all supplied
  // backgrounds is highest (used for gradients with two ends).
  function contrastText(...hexes) {
    const colors = hexes.filter(Boolean);
    if (!colors.length) return '#ffffff';
    const luminances = colors.map(luminance);
    const lightest = Math.max(...luminances);
    const darkest = Math.min(...luminances);
    const white = 1.05 / (darkest + 0.05);
    const dark = (lightest + 0.05) / 0.05;
    return dark > white ? '#0b0f19' : '#ffffff';
  }

  function mix(hex, target, amount) {
    const a = hexToRgb(hex);
    const b = hexToRgb(target);
    const t = Math.min(1, Math.max(0, amount));
    const toHex = (n) => Math.round(n).toString(16).padStart(2, '0');
    return `#${toHex(a.r + (b.r - a.r) * t)}${toHex(a.g + (b.g - a.g) * t)}${toHex(a.b + (b.b - a.b) * t)}`;
  }

  function lighten(hex, amount) { return mix(hex, '#ffffff', amount); }
  function darken(hex, amount) { return mix(hex, '#000000', amount); }

  function contrastRatio(a, b) {
    const la = luminance(a);
    const lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }

  // Nudge text-like colors until they are readable on the theme surface while
  // keeping the hue. Dark themes lighten, light themes darken.
  function readable(color, background, isDark, target) {
    let next = color;
    for (let i = 0; i < 24 && contrastRatio(next, background) < target; i++) {
      next = mix(next, isDark ? '#ffffff' : '#000000', 0.06);
    }
    return next;
  }

  // Same idea, but for text that sits on its own tinted badge background.
  function readableOnTint(color, surface, isDark, alpha, target) {
    let next = color;
    for (let i = 0; i < 32; i++) {
      const tint = mix(surface, next, alpha);
      if (contrastRatio(next, tint) >= target) break;
      next = mix(next, isDark ? '#ffffff' : '#000000', 0.05);
    }
    return next;
  }

  // Keep a two-hue accent gradient but limit its luminance spread so the
  // button label keeps a consistent contrast across the whole gradient.
  function accentGradientEnd(accent, accent2) {
    let end = mix(accent, accent2, 0.35);
    const on = contrastText(accent, end);
    for (let i = 0; i < 12 && Math.min(contrastRatio(on, accent), contrastRatio(on, end)) < 4; i++) {
      end = mix(end, accent, 0.25);
    }
    return end;
  }

  function buildVars(v, mode) {
    const isDark = mode === 'dark';
    const borderAlpha = isDark ? 0.48 : 0.32;
    const semantic = (color, alpha) => ({
      dim: rgba(color, alpha),
      border: rgba(color, borderAlpha),
      grad: `linear-gradient(135deg, ${color} 0%, ${lighten(color, isDark ? 0.18 : 0.14)} 100%)`,
      on: contrastText(color, lighten(color, isDark ? 0.18 : 0.14)),
    });
    const tintAlpha = {
      green: isDark ? 0.24 : 0.16,
      red: isDark ? 0.24 : 0.16,
      yellow: isDark ? 0.26 : 0.18,
      purple: isDark ? 0.24 : 0.14,
      orange: isDark ? 0.24 : 0.16,
      cyan: isDark ? 0.24 : 0.16,
      gray: isDark ? 0.24 : 0.12,
    };
    const accent = readable(v.ac, v.surf, isDark, 4.5);
    const greenColor = readableOnTint(v.green, v.surf, isDark, tintAlpha.green, 4.5);
    const redColor = readableOnTint(v.red, v.surf, isDark, tintAlpha.red, 4.5);
    const yellowColor = readableOnTint(v.yellow, v.surf, isDark, tintAlpha.yellow, 4.5);
    const purpleColor = readableOnTint(v.purple, v.surf, isDark, tintAlpha.purple, 4.5);
    const orangeColor = readableOnTint(v.orange, v.surf, isDark, tintAlpha.orange, 4.5);
    const cyanColor = readableOnTint(v.cyan, v.surf, isDark, tintAlpha.cyan, 4.5);
    const secondaryColor = readable(v.sec, v.surf, isDark, 4.5);
    const text2 = readable(v.tx2, v.surf, isDark, 4.2);
    const text3 = readable(v.tx3, v.surf, isDark, 3.2);
    const gradientEnd = accentGradientEnd(accent, v.ac2);
    const green = semantic(greenColor, tintAlpha.green);
    const red = semantic(redColor, tintAlpha.red);
    const orange = semantic(orangeColor, tintAlpha.orange);
    const cyan = semantic(cyanColor, tintAlpha.cyan);
    const gray = semantic(secondaryColor, tintAlpha.gray);

    return {
      '--bg': v.bg,
      '--bg-soft': v.soft,
      '--bg-top': v.soft,
      '--surface': v.surf,
      '--surface-raised': v.raise,
      '--border': v.bd,
      '--border-light': v.bd2,
      '--card-border': isDark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.04)',
      '--hover-bg': isDark ? v.raise : darken(v.soft, 0.04),
      '--table-stripe': v.soft,
      '--text': v.tx,
      '--text-2': text2,
      '--text-3': text3,
      '--accent': accent,
      '--accent-hover': isDark ? lighten(accent, 0.12) : darken(accent, 0.1),
      '--accent-2': v.ac2,
      '--accent-dim': rgba(accent, isDark ? 0.18 : 0.1),
      '--accent-border': rgba(accent, isDark ? 0.45 : 0.28),
      '--accent-grad': `linear-gradient(135deg, ${accent} 0%, ${gradientEnd} 100%)`,
      '--on-accent': contrastText(accent, gradientEnd),
      '--secondary': secondaryColor,
      '--secondary-dim': rgba(secondaryColor, isDark ? 0.22 : 0.12),
      '--gray-border': gray.border,
      '--green': greenColor,
      '--green-dim': green.dim,
      '--green-border': green.border,
      '--green-grad': green.grad,
      '--on-green': green.on,
      '--red': redColor,
      '--red-dim': red.dim,
      '--red-border': red.border,
      '--red-grad': red.grad,
      '--on-red': red.on,
      '--yellow': yellowColor,
      '--yellow-dim': rgba(yellowColor, tintAlpha.yellow),
      '--yellow-border': rgba(yellowColor, borderAlpha),
      '--purple': purpleColor,
      '--purple-dim': rgba(purpleColor, tintAlpha.purple),
      '--purple-border': rgba(purpleColor, borderAlpha),
      '--orange': orangeColor,
      '--orange-dim': orange.dim,
      '--orange-border': orange.border,
      '--orange-grad': orange.grad,
      '--on-orange': orange.on,
      '--cyan': cyanColor,
      '--cyan-dim': cyan.dim,
      '--cyan-border': cyan.border,
      '--cyan-grad': cyan.grad,
      '--on-cyan': cyan.on,
      '--gray-dim': isDark ? v.raise : v.soft,
      '--gray-grad': gray.grad,
      '--on-gray': gray.on,
      '--chip-count-bg': isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)',
      '--nav-bg': rgba(v.surf, isDark ? 0.9 : 0.94),
      '--shadow-sm': isDark ? '0 1px 2px rgba(0, 0, 0, 0.5)' : '0 1px 2px rgba(15, 23, 42, 0.05)',
      '--shadow': isDark ? '0 2px 12px rgba(0, 0, 0, 0.45)' : '0 2px 10px rgba(15, 23, 42, 0.07)',
      '--shadow-lg': isDark ? '0 16px 40px rgba(0, 0, 0, 0.6)' : '0 12px 32px rgba(15, 23, 42, 0.12)',
    };
  }

  function getTheme(id) {
    return THEMES.find(theme => theme.id === id) || THEMES[0];
  }

  function fontStack(family, mono) {
    const raw = String(family || '').trim();
    if (!raw) return mono ? "'DM Mono', monospace" : "'Inter', sans-serif";
    if (GENERIC_FAMILIES.has(raw.toLowerCase())) return raw;
    const safe = raw.replace(/["'\\;{}<>]/g, '').trim();
    if (!safe) return mono ? "'DM Mono', monospace" : "'Inter', sans-serif";
    const fallback = mono || /mono|code|console|courier|consolas|menlo|monaco/i.test(safe) ? 'monospace' : 'sans-serif';
    return `"${safe}", ${fallback}`;
  }

  function normalize(raw) {
    const merged = Object.assign({}, DEFAULTS, raw && typeof raw === 'object' ? raw : {});
    return {
      theme: getTheme(merged.theme).id,
      mode: merged.mode === 'dark' ? 'dark' : 'light',
      fontFamily: String(merged.fontFamily || DEFAULTS.fontFamily),
      monoFamily: String(merged.monoFamily || DEFAULTS.monoFamily),
      baseSize: clamp(merged.baseSize, 12, 20),
      codeSize: clamp(merged.codeSize, 11, 18),
    };
  }

  function load() {
    try {
      return normalize(JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'));
    } catch (e) {
      return normalize(null);
    }
  }

  function persist(settings) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)); } catch (e) { /* storage unavailable */ }
  }

  function apply(raw) {
    const settings = normalize(raw);
    const theme = getTheme(settings.theme);
    const vars = buildVars(theme.variants[settings.mode], settings.mode);
    const root = document.documentElement;

    Object.keys(vars).forEach(key => root.style.setProperty(key, vars[key]));
    root.dataset.theme = theme.id;
    root.dataset.mode = settings.mode;
    root.style.colorScheme = settings.mode;
    root.style.fontSize = settings.baseSize + 'px';
    root.style.setProperty('--font', fontStack(settings.fontFamily, false));
    root.style.setProperty('--mono', fontStack(settings.monoFamily, true));
    root.style.setProperty('--code-size', settings.codeSize + 'px');

    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', theme.variants[settings.mode].surf);
    return settings;
  }

  function emit(settings) {
    try {
      window.dispatchEvent(new CustomEvent('testflow:settings', { detail: settings }));
    } catch (e) { /* older browsers */ }
  }

  function set(partial) {
    const next = normalize(Object.assign({}, load(), partial));
    persist(next);
    apply(next);
    emit(next);
    return next;
  }

  function reset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    const next = normalize(null);
    apply(next);
    emit(next);
    return next;
  }

  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY) {
      const next = apply(load());
      emit(next);
    }
  });

  const initial = apply(load());

  window.TestFlowSettings = {
    THEMES,
    DEFAULTS,
    STORAGE_KEY,
    get: load,
    set,
    reset,
    apply,
    normalize,
    fontStack,
    getTheme,
    initial,
  };
})();
