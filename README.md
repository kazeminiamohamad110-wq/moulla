# پای منبر مولا (Moulla) — v153 R5 + Feedback

این شاخه نامزد نسخه ۱۵۳ است؛ `main` تا پایان بررسی‌ها و تأیید انتشار، نباید به‌عنوان نسخه نهایی ۱۵۳ معرفی شود.

- قفل نامزد: [v153](design/owner-v153-candidate-lock.json)؛ ۱۲۲۰ فایل سورس/تنظیمات، ۱۱۹۵ دارایی، ۲۰۱ پوستر و ۱۰۱۶ بخش متن.
- قابلیت تازه: «پیشنهادات و انتقادات» در مسیر «درباره ما ← ارتباط با ما».
- پیام‌ها به‌صورت رکوردهای مستقل با پیشوند `feedback:item:` در همان KV موجود `PMM_CONTENT` ذخیره می‌شوند؛ `manifest-v1`، متن‌ها و رسانه‌ها دست‌نخورده می‌مانند.
- API صندوق مدیریت: `GET /api/admin/feedback`; تغییر وضعیت: `POST /api/admin/feedback/status`. هر دو نیازمند نشست مدیر هستند.
- آزمون کامل: `bash scripts/run_v153_local_checks.sh`.
- ساخت APK آزمایشی مستقل: `python3 optimization/prepare_lossless_assets.py` سپس `gradle :app:assembleDebug -PpmmLosslessAssets=true`.
- ساخت APK رسمی بازار: فقط با کلید رسمی قبلی و workflow دستی `build-signed-release.yml`. گواهی SHA-256 باید با گواهی نسخه فعلی بازار تطبیق کند.
- استقرار Worker: workflow `owner-cloudflare-live-deploy.yml`؛ همان Worker، KV و secrets قبلی باید حفظ شوند. اگر مجوزها/Secrets حاضر نباشند، deploy متوقف می‌شود.
- [گزارش تحویل فارسی v153](docs/OWNER_V153_FEEDBACK_HANDOFF_FA.md).
- نسخه‌های تاریخی v150 و v152، قفل‌ها، شاخه‌ها و تگ‌ها حذف یا بازنویسی نمی‌شوند.

**وضعیت انتشار:** سورس و آزمون محلی نامزد ۱۵۳ در حال آماده‌سازی است؛ تا پیش از ثبت GitHub، CI سبز، استقرار Worker، ساخت Release امضاشده با گواهی درست و نصب آزمایشی روی گوشی، این نسخه انتشار رسمی بازار نیست.
