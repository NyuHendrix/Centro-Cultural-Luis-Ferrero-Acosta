import { createContext, useCallback, useEffect, useMemo } from 'react';
import { useLocalStorage } from '@/Hooks/useLocalStorage';
import { A11Y_KEY, FONT_SCALES } from '@/Utils/constants';

export interface AccessibilitySettings {
  fontScale: 'sm' | 'md' | 'lg' | 'xl';
  reducedMotion: boolean;
  underlineLinks: boolean;
  highContrast: boolean;
  visualFeedback: boolean;
}

export interface A11yContextValue extends AccessibilitySettings {
  setFontScale: (fontScale: AccessibilitySettings['fontScale']) => void;
  increaseFont: () => void;
  decreaseFont: () => void;
  toggle: (key: keyof Omit<AccessibilitySettings, 'fontScale'>) => void;
  reset: () => void;
}

export const A11yContext = createContext<A11yContextValue | null>(null);

const DEFAULTS: AccessibilitySettings = {
  fontScale: 'md',
  reducedMotion: false,
  underlineLinks: false,
  highContrast: false,
  visualFeedback: true,
};

export function A11yProvider({ children }: { children: import('react').ReactNode }) {
  const [settings, setSettings] = useLocalStorage<AccessibilitySettings>(A11Y_KEY, DEFAULTS);

  useEffect(() => {
    const root = document.documentElement;
    const scale = FONT_SCALES.find((f) => f.id === settings.fontScale)?.value ?? 1;

    root.style.fontSize = `${16 * scale}px`;
    root.dataset.fontScale = settings.fontScale;
    root.classList.toggle('reduce-motion', settings.reducedMotion);
    root.classList.toggle('underline-links', settings.underlineLinks);
    root.classList.toggle('high-contrast', settings.highContrast);
    root.classList.toggle('visual-feedback', settings.visualFeedback);
  }, [settings]);

  const setFontScale = useCallback(
    (fontScale: AccessibilitySettings['fontScale']) => setSettings((prev) => ({ ...prev, fontScale })),
    [setSettings],
  );

  const increaseFont = useCallback(() => {
    setSettings((prev) => {
      const idx = FONT_SCALES.findIndex((f) => f.id === prev.fontScale);
      return { ...prev, fontScale: FONT_SCALES[Math.min(idx + 1, FONT_SCALES.length - 1)].id };
    });
  }, [setSettings]);

  const decreaseFont = useCallback(() => {
    setSettings((prev) => {
      const idx = FONT_SCALES.findIndex((f) => f.id === prev.fontScale);
      return { ...prev, fontScale: FONT_SCALES[Math.max(idx - 1, 0)].id };
    });
  }, [setSettings]);

  const toggle = useCallback(
    (key: keyof Omit<AccessibilitySettings, 'fontScale'>) => setSettings((prev) => ({ ...prev, [key]: !prev[key] })),
    [setSettings],
  );

  const reset = useCallback(() => setSettings(DEFAULTS), [setSettings]);

  const value: A11yContextValue = useMemo(
    () => ({ ...settings, setFontScale, increaseFont, decreaseFont, toggle, reset }),
    [settings, setFontScale, increaseFont, decreaseFont, toggle, reset],
  );

  return <A11yContext.Provider value={value}>{children}</A11yContext.Provider>;
}