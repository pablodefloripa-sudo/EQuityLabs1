import { memo } from 'react';
import { useWallpaperSettings, type WallpaperSettings } from './WallpaperSelector';

const PRESET_WALLPAPERS: Record<string, string> = {
  'carbon': 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f0f23 100%)',
  'night-sky': 'linear-gradient(to bottom, #0f0c29 0%, #302b63 50%, #24243e 100%)',
  'deep-ocean': 'linear-gradient(135deg, #0a192f 0%, #112240 50%, #0a192f 100%)',
  'geometric': 'repeating-linear-gradient(45deg, #1a1a2e 0px, #1a1a2e 10px, #16213e 10px, #16213e 20px)',
};

export const CustomBackground = memo(() => {
  const settings = useWallpaperSettings();

  const getBackgroundStyle = (): React.CSSProperties => {
    if (settings.type === 'none') {
      return {};
    }

    if (settings.type === 'preset' && settings.presetId) {
      return {
        background: PRESET_WALLPAPERS[settings.presetId],
        opacity: settings.opacity,
      };
    }

    if (settings.type === 'custom' && settings.customUrl) {
      return {
        backgroundImage: `url(${settings.customUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        opacity: settings.opacity,
      };
    }

    return {};
  };

  if (settings.type === 'none') {
    return null;
  }

  return (
    <div
      className="fixed inset-0 -z-5 pointer-events-none transition-opacity duration-500"
      style={getBackgroundStyle()}
    />
  );
});

CustomBackground.displayName = 'CustomBackground';
