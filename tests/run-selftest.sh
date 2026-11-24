#!/bin/sh
# Pay-engine selftest without a browser. Prints PASS or FAIL.
# The checks live only in selftest.html; this runs them in macOS JavaScriptCore.
cd "$(dirname "$0")/.." || exit 1
T=$(mktemp -t selftest).js
{ cat tests/selftest_cli.js; python3 -c "import re;print(re.search(r'<script>\n(.*)</script>',open('selftest.html').read(),re.S).group(1))"; } > "$T"
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc "$T"
