import { ChromeOverlayState, ScreenSize, enforceChromeOverlayPolicy } from './responsive-layout.service';

describe('enforceChromeOverlayPolicy', () => {
  const combos: ChromeOverlayState[] = [
    { catalogOpen: false, outlineOpen: false, versionsOpen: false, footerOpen: false },
    { catalogOpen: true, outlineOpen: false, versionsOpen: false, footerOpen: false },
    { catalogOpen: false, outlineOpen: true, versionsOpen: false, footerOpen: false },
    { catalogOpen: false, outlineOpen: false, versionsOpen: true, footerOpen: false },
    { catalogOpen: false, outlineOpen: false, versionsOpen: false, footerOpen: true },
    { catalogOpen: true, outlineOpen: true, versionsOpen: false, footerOpen: false },
    { catalogOpen: true, outlineOpen: false, versionsOpen: true, footerOpen: false },
    { catalogOpen: true, outlineOpen: false, versionsOpen: false, footerOpen: true },
    { catalogOpen: false, outlineOpen: true, versionsOpen: true, footerOpen: false },
    { catalogOpen: false, outlineOpen: true, versionsOpen: false, footerOpen: true },
    { catalogOpen: false, outlineOpen: false, versionsOpen: true, footerOpen: true },
    { catalogOpen: true, outlineOpen: true, versionsOpen: true, footerOpen: false },
    { catalogOpen: true, outlineOpen: true, versionsOpen: false, footerOpen: true },
    { catalogOpen: true, outlineOpen: false, versionsOpen: true, footerOpen: true },
    { catalogOpen: false, outlineOpen: true, versionsOpen: true, footerOpen: true },
    { catalogOpen: true, outlineOpen: true, versionsOpen: true, footerOpen: true }
  ];

  const immersiveExpectation: ChromeOverlayState = {
    catalogOpen: false,
    outlineOpen: false,
    versionsOpen: false,
    footerOpen: false
  };

  it('preserves the arrangement on large screens', () => {
    const screen: ScreenSize = { width: 1920, height: 1080, category: 'large' };
    combos.forEach(state => {
      const result = enforceChromeOverlayPolicy(screen, state);
      expect(result).toEqual({ ...state });
      expect(result).not.toBe(state);
    });
  });

  it('normalizes truthy/falsy inputs', () => {
    const screen: ScreenSize = { width: 2000, height: 1200, category: 'large' };
    const result = enforceChromeOverlayPolicy(screen, {
      catalogOpen: 1 as unknown as boolean,
      outlineOpen: '' as unknown as boolean,
      versionsOpen: 'true' as unknown as boolean,
      footerOpen: null as unknown as boolean
    });

    expect(result).toEqual({
      catalogOpen: true,
      outlineOpen: false,
      versionsOpen: true,
      footerOpen: false
    });
  });

  ['desktop', 'tablet', 'mobile'].forEach(category => {
    it(`forces an immersive canvas on ${category} screens`, () => {
      const screen: ScreenSize = { width: 1280, height: 800, category: category as ScreenSize['category'] };
      combos.forEach(state => {
        const result = enforceChromeOverlayPolicy(screen, state);
        expect(result).toEqual(immersiveExpectation);
      });
    });
  });
});
