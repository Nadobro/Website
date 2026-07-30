import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { GlowButton } from '@/components/GlowButton';
import { LINKS } from '@/constants/links';
import { useColors } from '@/hooks/useColors';

type IconSpec =
  | { lib: 'feather'; name: keyof typeof Feather.glyphMap }
  | { lib: 'mci'; name: keyof typeof MaterialCommunityIcons.glyphMap };

interface Feature {
  icon: IconSpec;
  title: string;
  description: string;
}

const FEATURES: Feature[] = [
  {
    icon: { lib: 'feather', name: 'message-square' },
    title: 'Text-to-Trade',
    description:
      'Type "Long 0.05 BTC 49x" and NadoBro executes it instantly. Natural language, zero friction.',
  },
  {
    icon: { lib: 'mci', name: 'brain' },
    title: 'Conversational AI',
    description:
      'Ask for market context, alpha insights, and trading assistance in plain English. NadoBro understands.',
  },
  {
    icon: { lib: 'feather', name: 'users' },
    title: 'Copy Trading',
    description:
      'Follow top traders and mirror their moves directly from chat. Learn from the best, execute like a pro.',
  },
  {
    icon: { lib: 'feather', name: 'grid' },
    title: 'Strategy Tools',
    description:
      'Grid, Reverse Grid, Dynamic Grid, Mid Mode, Volume Bot, Delta Neutral. All accessible via commands.',
  },
  {
    icon: { lib: 'mci', name: 'safe' },
    title: 'Vault Access & Alerts',
    description:
      'Get notified when deposit opportunities appear in Nado Vaults. Never miss high-yield moments.',
  },
  {
    icon: { lib: 'feather', name: 'dollar-sign' },
    title: 'Cost-per-Point Tracking',
    description:
      "Know exactly what you're spending to earn points and optimize your strategy in real-time.",
  },
  {
    icon: { lib: 'mci', name: 'flask-outline' },
    title: 'Dual Mode',
    description:
      'Test strategies safely with simulated funds before committing real capital. Risk-free experimentation.',
  },
];

function FeatureIcon({ spec, color }: { spec: IconSpec; color: string }) {
  if (spec.lib === 'feather') {
    return <Feather name={spec.name} size={22} color={color} />;
  }
  return <MaterialCommunityIcons name={spec.name} size={22} color={color} />;
}

export default function FeaturesScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topInset + 16, paddingBottom: bottomInset + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Text style={[styles.title, { color: colors.foreground }]}>
        Everything you need.
      </Text>
      <Text style={[styles.titleMuted, { color: colors.mutedForeground }]}>
        Nothing you don't.
      </Text>

      <View style={styles.cards}>
        {FEATURES.map((feature, index) => (
          <View
            key={feature.title}
            testID={`feature-card-${index}`}
            style={[
              styles.card,
              {
                backgroundColor: colors.card,
                borderColor: `${colors.primary}22`,
              },
            ]}
          >
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: `${colors.primary}1a` },
              ]}
            >
              <FeatureIcon spec={feature.icon} color={colors.primary} />
            </View>
            <Text style={[styles.cardTitle, { color: colors.foreground }]}>
              {feature.title}
            </Text>
            <Text
              style={[styles.cardDescription, { color: colors.mutedForeground }]}
            >
              {feature.description}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.cta}>
        <GlowButton
          label="Open in Telegram"
          url={LINKS.telegram}
          icon="send"
          testID="features-button-telegram"
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
  },
  title: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
    letterSpacing: -0.5,
  },
  titleMuted: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 30,
    letterSpacing: -0.5,
    marginBottom: 22,
  },
  cards: {
    gap: 14,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 20,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  cardTitle: {
    fontFamily: 'SpaceGrotesk_600SemiBold',
    fontSize: 18,
    marginBottom: 6,
  },
  cardDescription: {
    fontFamily: 'SpaceGrotesk_400Regular',
    fontSize: 14,
    lineHeight: 21,
  },
  cta: {
    marginTop: 28,
    maxWidth: 400,
    width: '100%',
    alignSelf: 'center',
  },
});
