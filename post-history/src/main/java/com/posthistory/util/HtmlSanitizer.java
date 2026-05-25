package com.posthistory.util;

import java.util.regex.Pattern;

public final class HtmlSanitizer {

    private static final Pattern STYLE_PATTERN =
            Pattern.compile("<style[\\s\\S]*?</style>", Pattern.CASE_INSENSITIVE);
    private static final Pattern SCRIPT_PATTERN =
            Pattern.compile("<script[\\s\\S]*?</script>", Pattern.CASE_INSENSITIVE);
    private static final Pattern TAG_PATTERN =
            Pattern.compile("<[^>]+>");
    private static final Pattern EXCESSIVE_NEWLINES =
            Pattern.compile("\\n{3,}");
    private static final Pattern TRAILING_WHITESPACE_LINES =
            Pattern.compile("[ \\t]+\\n");

    private HtmlSanitizer() {}

    public static String stripHtml(String input) {
        if (input == null || input.isEmpty()) {
            return "";
        }
        String s = STYLE_PATTERN.matcher(input).replaceAll("");
        s = SCRIPT_PATTERN.matcher(s).replaceAll("");
        s = TAG_PATTERN.matcher(s).replaceAll("");
        s = decodeEntities(s);
        s = s.replace("\r\n", "\n");
        s = TRAILING_WHITESPACE_LINES.matcher(s).replaceAll("\n");
        s = EXCESSIVE_NEWLINES.matcher(s).replaceAll("\n\n");
        return s.trim();
    }

    private static String decodeEntities(String s) {
        s = s.replace("&nbsp;", " ");
        s = s.replace("&amp;", "&");
        s = s.replace("&lt;", "<");
        s = s.replace("&gt;", ">");
        s = s.replace("&quot;", "\"");
        s = s.replace("&#39;", "'");
        return s;
    }
}
