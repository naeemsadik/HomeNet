import { StyleSheet, Text, View } from "react-native";
import { AppLink } from "@/components/ui";
import { colorTokens, fonts } from "@/theme";

/** The pages a reader can open to check the figures stated above. */
export function SourceLinks({ links }: { links: { href: string; label: string }[] }) {
  return (
    <View style={styles.list}>
      {links.map((link) => (
        <AppLink key={link.href} href={link.href} accessibilityLabel={link.label} style={styles.link}>
          <Text style={styles.label}>{link.label}</Text>
        </AppLink>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    marginTop: 8,
    marginBottom: 16,
  },
  link: {
    minHeight: 44,
    justifyContent: "center",
  },
  label: {
    color: colorTokens.brandText,
    fontFamily: fonts.semiBold,
    fontSize: 14,
    lineHeight: 21,
    textDecorationLine: "underline",
  },
});
