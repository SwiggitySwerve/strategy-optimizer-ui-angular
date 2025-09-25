import { CanvasPreferencesService } from './canvas-preferences.service';

describe('CanvasPreferencesService', () => {
  let service: CanvasPreferencesService;
  const KEY = 'flowCanvasPrefs.v1';
  const originalGetItem = localStorage.getItem;
  const originalSetItem = localStorage.setItem;

  beforeEach(() => {
    // Use real localStorage but clear between tests
    localStorage.removeItem(KEY);
    service = new CanvasPreferencesService();
  });

  afterAll(() => {
    // Restore in case something mocked in future
    localStorage.getItem = originalGetItem.bind(localStorage);
    localStorage.setItem = originalSetItem.bind(localStorage);
  });

  it('returns defaults when no prefs stored', () => {
    const prefs = service.getPreferences();
    expect(prefs.isGridVisible).toBe(true);
    expect(prefs.isSnapEnabled).toBe(true);
    expect(prefs.paletteOpen).toBe(true);
    expect(prefs.zoomLevel).toBe(100);
  });

  it('persists and retrieves preferences', () => {
    service.setPreferences({ isGridVisible: false, zoomLevel: 125 });
    const prefs = service.getPreferences();
    expect(prefs.isGridVisible).toBe(false);
    expect(prefs.zoomLevel).toBe(125);
  });
});


