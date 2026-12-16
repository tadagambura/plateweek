import type { Brand } from '@/kit/theme';

export const brand: Brand = {
  slug: 'plateweek',
  name: 'PlateWeek',
  tagline: "Plan the week's meals, and the shop writes itself.",
  fonts: { display: 'LilitaOne_400Regular' },
  defaultTheme: 'red',
  radius: 18,
  light: { bg: '#FFF5F3', surface: '#FFFFFF', surfaceAlt: '#FBE3DF', text: '#241212', textMuted: '#6B4A4A', border: '#F0D0CB', primary: '#B71C1C', primaryText: '#FFFFFF', accent: '#2E7D32', accentText: '#FFFFFF', success: '#1B7A35', warning: '#8A5300', danger: '#B3261E', focus: '#B71C1C' },
  dark: { bg: '#170B0B', surface: '#231212', surfaceAlt: '#321B1B', text: '#FBEAEA', textMuted: '#CBA9A9', border: '#442626', primary: '#FF8A80', primaryText: '#2A0505', accent: '#81C784', accentText: '#06240A', success: '#7FD99A', warning: '#F3B44C', danger: '#FF8A80', focus: '#FF8A80' },
  premiumPerks: ['Unlimited meals (free has 20)', 'Plan up to 8 weeks ahead', 'A weekly food budget', 'No ads, ever'],
  privacyUrl: 'https://kaoticchainz.com/privacy',
  termsUrl: 'https://kaoticchainz.com/terms',
  supportEmail: 'hello@kaoticchainz.com',
};
