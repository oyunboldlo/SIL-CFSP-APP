#!/bin/sh
# src/ доторх хэсгүүдийг нэг index.html болгож нийлүүлнэ
set -e
cd "$(dirname "$0")"
{ cat src/00-head.html; echo "<script>"; cat src/10-lessons.js src/20-distractors.js src/12-generators.js src/30-additions.js src/35-length.js src/40-calc.js src/50-app.js; echo "</script>"; echo "</body>"; echo "</html>"; } > index.html
echo "index.html: $(wc -c < index.html) байт"
