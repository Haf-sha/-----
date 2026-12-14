#!/bin/zsh
# تشغيل معجمي محليًا: كل الحسابات والبيانات داخل المتصفح، دون إنترنت.
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo "Node.js غير مثبت. ثبّته من https://nodejs.org (الإصدار 24 أو أحدث)."
  read -r "?اضغط Enter للإغلاق..."
  exit 1
fi
if curl -s --max-time 2 http://127.0.0.1:4300/ >/dev/null 2>&1; then
  echo "معجمي يعمل بالفعل. أفتح المتصفح…"
  open "http://127.0.0.1:4300"
  exit 0
fi
if [ ! -d node_modules ]; then
  echo "جارٍ تثبيت الحزم لأول مرة…"
  npm install || exit 1
fi
if [ ! -f dist/personal-dictionary/browser/index.html ]; then
  echo "جارٍ بناء واجهة التطبيق…"
  npm run build || exit 1
fi
( sleep 2; open "http://127.0.0.1:4300" ) &
echo "جارٍ تشغيل معجمي محليًا على http://127.0.0.1:4300 — أغلق هذه النافذة للإيقاف."
npm start
