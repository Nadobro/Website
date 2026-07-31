import React from 'react';
import {
  Image,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Feather, FontAwesome6 } from '@expo/vector-icons';
import { GlowButton } from '@/components/GlowButton';
import { LINKS } from '@/constants/links';
import { useColors } from '@/hooks/useColors';

const logo = require('@/assets/images/logo-transparent.png');
const mascot = require('@/assets/images/mascot.png');

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const topInset = Platform.OS === 'web' ? 67 : insets.top;
  const bottomInset = Platform.OS === 'web' ? 34 : insets.bottom;

  const openSocial = (url: string) => {
    Haptics.selectionAsync();
    Linking.openURL(url);
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.content,
        { paddingTop: topInset + 16, paddingBottom: bottomInset + 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <Image
        source={logo}
        style={styles.logo}
        resizeMode="contain"
        accessibilityLabel="NadoBro"
        testID="home-logo"
      />

      <View
        style={[
          styles.badge,
          { borderColor: `${colors.primary}33`, backgroundColor: `${colors.primary}14` },
        ]}
      >
        <View style={[styles.dot, { backgroundColor: colors.secondary }]} />
        <Text style={[styles.badgeText, { color: colors.primary }]}>
          Live on Nado DEX
        </Text>
      </View>

      <View style={styles.mascotWrap}>
        <View
          style={[
            styles.mascotGlow,
            { backgroundColor: colors.primary, opacity: 0.12 },
          ]}
        />
        <Image
          source={mascot}
          style={styles.mascot}
          resizeMode="contain"
          testID="home-mascot"
        />
      </View>

      <Text style={[styles.headline, { color: colors.foreground }]}>
        Trade perps.{'\n'}
        <Text style={{ color: colors.primary }}>From Telegram.</Text>
      </Text>

      <Text style={[styles.subtitle, { color: colors.mutedForeground }]}>
        Execute perpetual futures with natural language. NadoBro is your AI
        trading assistant on Nado DEX (Ink L2).
      </Text>

      <View style={styles.buttons}>
        <GlowButton
          label="Open in Telegram"
          url={LINKS.telegram}
          icon="send"
          testID="button-open-telegram"
        />
        <GlowButton
          label="Read Docs"
          url={LINKS.docs}
          icon="file-text"
          variant="outline"
          testID="button-read-docs"
        />
      </View>

      <View style={styles.socialRow}>
        <Pressable
          testID="link-twitter"
          onPress={() => openSocial(LINKS.twitter)}
          style={({ pressed }) => [
            styles.socialButton,
            { borderColor: colors.border, backgroundColor: colors.card },
            pressed && { opacity: 0.7 },
          ]}
        >
          <FontAwesome6 name="x-twitter" size={20} color={colors.mutedForeground} />
        </Pressable>
        <Pressable
          testID="link-github"
          onPress={() => openSocial(LINKS.github)}
          style={({ pressed }) => [
            styles.socialButton,
            { borderColor: colors.border, backgroundColor: colors.card },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Feather name="github" size={20} color={colors.mutedForeground} />
        </Pressable>
        <Pressable
          testID="link-telegram"
          onPress={() => openSocial(LINKS.telegram)}
          style={({ pressed }) => [
            styles.socialButton,
            { borderColor: colors.border, backgroundColor: colors.card },
            pressed && { opacity: 0.7 },
          ]}
        >
          <Feather name="send" size={20} color={colors.mutedForeground} />
        </Pressable>
      </View>

      <Text style={[styles.footerText, { color: colors.mutedForeground }]}>
        © {new Date().getFullYear()} NadoBro. Built for traders who think in
        commands.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  logo: {
    // The supplied artwork is a stacked lockup (monogram above wordmark) at
    // roughly 1.25:1, not the wide banner this style previously assumed.
    // Sized so the wordmark lands near the 10-14px cap height the website
    // uses, which keeps it readable without competing with the mascot.
    width: 160,
    height: 128,
    marginBottom: 12,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  badgeText: {
    fontFamily: 'JetBrainsMono_500Medium',
    fontSize: 12,
    letterSpacing: 0.5,
  },
  mascotWrap: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  mascotGlow: {
    position: 'absolute',
    width: 240,
    height: 240,
    borderRadius: 120,
  },
  mascot: {
    width: 240,
    height: 240,
  },
  headline: {
    fontFamily: 'SpaceGrotesk_700Bold',
    fontSize: 40,
    lineHeight: 44,
    textAlign: 'center',
    letterSpacing: -1,
    marginTop: 4,
  },
  subtitle: {
    fontFamily: 'SpaceGrotesk_400Regular',
    fontSize: 16,
    lineHeight: 24,
    textAlign: 'center',
    marginTop: 14,
    maxWidth: 340,
  },
  buttons: {
    width: '100%',
    gap: 12,
    marginTop: 28,
    maxWidth: 400,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 32,
  },
  socialButton: {
    width: 48,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerText: {
    fontFamily: 'JetBrainsMono_400Regular',
    fontSize: 11,
    textAlign: 'center',
    marginTop: 28,
  },
});
