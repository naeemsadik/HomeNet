import React, { memo, useCallback, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Link, type Href } from "expo-router";
import { Check, Copy } from "@/components/icons";
import { isSafeLinkUrl } from "@/lib/safeUrl";
import { sanitizeMarkdown } from "@/lib/safeMarkdown";
import { useTranslation } from "@/i18n";
import { colors, fonts, radius, webPointer } from "@/theme";

interface MarkdownRendererProps {
  content: string;
}

const CodeBlock = memo(function CodeBlock({ code }: { code: string }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        // Safe fallback
      }
    }
  }, [code]);

  return (
    <View style={styles.codeContainer}>
      <View style={styles.codeHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={copied ? t("guides.markdown.copied") : t("guides.markdown.copyCode")}
          onPress={handleCopy}
          style={({ pressed, hovered }: any) => [
            styles.copyBtn,
            hovered && { opacity: 0.8 },
            webPointer,
          ]}
        >
          {copied ? (
            <Check color="#04cf92" size={13} strokeWidth={2.5} />
          ) : (
            <Copy color={colors.muted} size={13} strokeWidth={2} />
          )}
          <Text style={[styles.copyBtnText, copied && { color: "#04cf92" }]}>
            {copied ? t("guides.markdown.copied") : t("guides.markdown.copyCode")}
          </Text>
        </Pressable>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.codeScroll}>
        <Text style={styles.codeText}>{code}</Text>
      </ScrollView>
    </View>
  );
});

/**
 * Parses inline formatting like **bold**, *italic*, and [link](url).
 */
function renderInlineText(text: string, keyPrefix: string) {
  // Regex to match **bold**, *italic*, and [anchor](url)
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;

    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <Text key={key} style={styles.boldText}>
          {part.slice(2, -2)}
        </Text>
      );
    }

    if (part.startsWith("*") && part.endsWith("*")) {
      return (
        <Text key={key} style={styles.italicText}>
          {part.slice(1, -1)}
        </Text>
      );
    }

    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, linkText, linkUrl] = linkMatch;
      // A page of this site: one slash, so "//other.host" does not count.
      const internal = /^\/(?![/\\])/.test(linkUrl);
      // Guide text can come from the API; a javascript: link would run.
      // Unsafe links render as plain text rather than a link that does nothing.
      if (!internal && !isSafeLinkUrl(linkUrl)) {
        return <Text key={key}>{linkText}</Text>;
      }

      // The router's Link is a real <a href> on the web, which crawlers follow.
      return (
        <Link
          href={linkUrl as Href}
          key={key}
          rel={internal ? undefined : "noopener noreferrer"}
          style={styles.linkText}
          target={internal ? undefined : "_blank"}
        >
          {linkText}
        </Link>
      );
    }

    return <Text key={key}>{part}</Text>;
  });
}

/**
 * Lightweight, zero-dependency Markdown renderer built specifically
 * with React Native primitives to render guides cleanly across Web, iOS, and Android.
 */
export function MarkdownRenderer({ content }: MarkdownRendererProps) {
  const { t } = useTranslation();
  // Guide text can come from the Content Portal as an editor typed it. The
  // API guides are cleaned when they are read (contentGuide), and this cleans
  // again, so no path to the screen skips it: raw HTML goes, unsafe link
  // targets go. Everything below renders as <Text>, never as HTML.
  const safe = sanitizeMarkdown(content);
  if (!safe) return null;

  const rawLines = safe.split("\n");
  const elements: React.ReactNode[] = [];
  let index = 0;

  while (index < rawLines.length) {
    const line = rawLines[index];
    const trimmed = line.trim();

    // 1. Skip completely empty lines
    if (!trimmed) {
      index++;
      continue;
    }

    // 2. Horizontal rule
    if (trimmed === "---" || trimmed === "***" || trimmed === "___") {
      elements.push(<View key={`hr-${index}`} style={styles.hr} />);
      index++;
      continue;
    }

    // 3. Headings, one level below the page's own <h1> (the guide title)
    if (trimmed.startsWith("### ")) {
      elements.push(
        <Text key={`h3-${index}`} accessibilityRole="header" aria-level={4} style={styles.h3}>
          {trimmed.slice(4)}
        </Text>,
      );
      index++;
      continue;
    }

    if (trimmed.startsWith("## ")) {
      elements.push(
        <Text key={`h2-${index}`} accessibilityRole="header" aria-level={3} style={styles.h2}>
          {trimmed.slice(3)}
        </Text>,
      );
      index++;
      continue;
    }

    if (trimmed.startsWith("# ")) {
      elements.push(
        <Text key={`h1-${index}`} accessibilityRole="header" aria-level={2} style={styles.h1}>
          {trimmed.slice(2)}
        </Text>,
      );
      index++;
      continue;
    }

    // Code block detection (```)
    if (trimmed.startsWith("```")) {
      const codeLines: string[] = [];
      index++;
      while (index < rawLines.length && !rawLines[index].trim().startsWith("```")) {
        codeLines.push(rawLines[index]);
        index++;
      }
      if (index < rawLines.length) index++;
      elements.push(<CodeBlock key={`code-${index}`} code={codeLines.join("\n")} />);
      continue;
    }

    // 4. Blockquote / Alert
    if (trimmed.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (index < rawLines.length && rawLines[index].trim().startsWith("> ")) {
        quoteLines.push(rawLines[index].trim().slice(2));
        index++;
      }
      elements.push(
        <View
          key={`quote-${index}`}
          style={styles.blockquote}
          accessibilityRole="alert"
          accessibilityLabel={t("guides.markdown.noteAria")}
        >
          <Text style={styles.blockquoteText}>
            {renderInlineText(quoteLines.join(" "), `quote-inner-${index}`)}
          </Text>
        </View>,
      );
      continue;
    }

    // 5. Table detection (| col 1 | col 2 |)
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const tableLines: string[] = [];
      while (
        index < rawLines.length &&
        rawLines[index].trim().startsWith("|") &&
        rawLines[index].trim().endsWith("|")
      ) {
        tableLines.push(rawLines[index].trim());
        index++;
      }

      if (tableLines.length >= 2) {
        const headerRow = tableLines[0]
          .split("|")
          .filter((_, i, arr) => i > 0 && i < arr.length - 1)
          .map((c) => c.trim());

        // Skip line 1 which is separator | :--- | :--- |
        const bodyRows = tableLines.slice(2).map((row) =>
          row
            .split("|")
            .filter((_, i, arr) => i > 0 && i < arr.length - 1)
            .map((c) => c.trim()),
        );

        elements.push(
          <ScrollView
            key={`table-scroll-${index}`}
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.tableScroll}
            contentContainerStyle={styles.tableScrollContent}
          >
            <View style={styles.tableWrapper}>
              <View style={styles.tableHeaderRow}>
                {headerRow.map((col, colIdx) => (
                  <View key={`th-${colIdx}`} style={styles.tableHeaderCell}>
                    <Text style={styles.tableHeaderText}>{col}</Text>
                  </View>
                ))}
              </View>
              {bodyRows.map((row, rowIdx) => (
                <View
                  key={`tr-${rowIdx}`}
                  style={[
                    styles.tableRow,
                    rowIdx % 2 === 1 && styles.tableRowAlt,
                  ]}
                >
                  {row.map((cell, cellIdx) => (
                    <View key={`td-${rowIdx}-${cellIdx}`} style={styles.tableCell}>
                      <Text style={styles.tableCellText}>
                        {renderInlineText(cell, `td-inner-${rowIdx}-${cellIdx}`)}
                      </Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          </ScrollView>,
        );
        continue;
      }
    }

    // 6. Unordered list (- or *)
    if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      const listItems: string[] = [];
      while (
        index < rawLines.length &&
        (rawLines[index].trim().startsWith("- ") ||
          rawLines[index].trim().startsWith("* "))
      ) {
        listItems.push(rawLines[index].trim().slice(2));
        index++;
      }

      elements.push(
        <View key={`ul-${index}`} style={styles.listWrap}>
          {listItems.map((item, itemIdx) => (
            <View key={`li-${itemIdx}`} style={styles.listItem}>
              <View style={styles.bulletDot} />
              <Text style={styles.listText}>
                {renderInlineText(item, `li-inner-${itemIdx}`)}
              </Text>
            </View>
          ))}
        </View>,
      );
      continue;
    }

    // 7. Ordered list (1. 2. 3.)
    if (/^\d+\.\s/.test(trimmed)) {
      const listItems: { num: string; text: string }[] = [];
      while (index < rawLines.length && /^\d+\.\s/.test(rawLines[index].trim())) {
        const match = rawLines[index].trim().match(/^(\d+)\.\s+(.*)$/);
        if (match) {
          listItems.push({ num: match[1], text: match[2] });
        }
        index++;
      }

      elements.push(
        <View key={`ol-${index}`} style={styles.listWrap}>
          {listItems.map((item, itemIdx) => (
            <View key={`oli-${itemIdx}`} style={styles.listItem}>
              <Text style={styles.orderedNum}>{item.num}.</Text>
              <Text style={styles.listText}>
                {renderInlineText(item.text, `oli-inner-${itemIdx}`)}
              </Text>
            </View>
          ))}
        </View>,
      );
      continue;
    }

    // 8. Regular paragraph
    elements.push(
      <Text key={`p-${index}`} style={styles.paragraph}>
        {renderInlineText(trimmed, `p-inner-${index}`)}
      </Text>,
    );
    index++;
  }

  return <View style={styles.container}>{elements}</View>;
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 16,
  },
  h1: {
    color: colors.ink,
    fontFamily: fonts.headingExtraBold,
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.6,
    marginTop: 20,
    marginBottom: 4,
  },
  h2: {
    color: colors.ink,
    fontFamily: fonts.headingBold,
    fontSize: 22,
    lineHeight: 30,
    letterSpacing: -0.4,
    marginTop: 18,
    marginBottom: 4,
  },
  h3: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 17,
    lineHeight: 24,
    marginTop: 14,
    marginBottom: 2,
  },
  paragraph: {
    color: "#2C3E38",
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 27,
  },
  boldText: {
    fontFamily: fonts.bold,
    color: colors.ink,
  },
  italicText: {
    fontFamily: fonts.medium,
    fontStyle: "italic",
    color: "#3B4E48",
  },
  linkText: {
    color: colors.greenOnLight,
    fontFamily: fonts.semiBold,
    textDecorationLine: "underline",
  },
  hr: {
    width: "100%",
    height: 1,
    backgroundColor: colors.line,
    marginVertical: 12,
  },
  blockquote: {
    borderLeftWidth: 3.5,
    borderLeftColor: colors.green,
    backgroundColor: "#F0FDF8",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.xs,
    marginVertical: 8,
  },
  blockquoteText: {
    color: colors.ink,
    fontFamily: fonts.medium,
    fontSize: 15,
    lineHeight: 24,
  },
  listWrap: {
    gap: 8,
    marginVertical: 4,
    paddingLeft: 4,
  },
  listItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  bulletDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.green,
    marginTop: 10,
    flexShrink: 0,
  },
  orderedNum: {
    color: colors.greenOnLight,
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 24,
    minWidth: 20,
  },
  listText: {
    flex: 1,
    color: "#2C3E38",
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 26,
  },
  tableScroll: {
    width: "100%",
    marginVertical: 12,
  },
  tableScrollContent: {
    minWidth: "100%",
  },
  tableWrapper: {
    width: "100%",
    minWidth: 500,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
  },
  tableHeaderRow: {
    flexDirection: "row",
    backgroundColor: colors.soft,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  tableHeaderCell: {
    flex: 1,
    minWidth: 120,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  tableHeaderText: {
    color: colors.ink,
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  tableRow: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  tableRowAlt: {
    backgroundColor: "#FAFCFB",
  },
  tableCell: {
    flex: 1,
    minWidth: 120,
    paddingHorizontal: 12,
    paddingVertical: 10,
    justifyContent: "center",
  },
  tableCellText: {
    color: "#2C3E38",
    fontFamily: fonts.regular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  codeContainer: {
    width: "100%",
    backgroundColor: "#1E2925",
    borderRadius: radius.sm,
    overflow: "hidden",
    marginVertical: 10,
  },
  codeHeader: {
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.08)",
  },
  copyBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.xs,
  },
  copyBtnText: {
    color: colors.muted,
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  codeScroll: {
    padding: 14,
  },
  codeText: {
    color: "#E2E8F0",
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 20,
  },
});
