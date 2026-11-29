# تحویل نسخه ۱۵۳ و مدیریت مستقل — ۲۹ نوامبر ۲۰۲۶

## برنامه اصلی
- نسخه 153 / 1.0.3، شناسه `ir.nahj.towhidkarbordi`.
- Commit دقیق ساخت: `fd3cbc83b2fd58fe0e15cd9e55ded2e9d8f850d4`.
- [سورس دقیق ZIP](https://github.com/kazeminiamohamad110-wq/moulla/archive/fd3cbc83b2fd58fe0e15cd9e55ded2e9d8f850d4.zip)
- [بسته APK امضاشده و گزارش‌ها](https://github.com/kazeminiamohamad110-wq/moulla/actions/runs/46285532819/artifacts/15321216276)
- [اجرای موفق](https://github.com/kazeminiamohamad110-wq/moulla/actions/runs/46285532819)
- نام APK: `PayeMenbareMola-v153-MARKET-SIGNED.apk`.
- CI ساخت، امضای رمزنگاری، گواهی مورد انتظار، شناسه، نسخه، zipalign و آزمون‌های سورس را با موفقیت بررسی کرده است.
- SHA-256 گواهی: `c7edd33dfc92d90ac12e0a62ac7f09845ce9d7e489430a415f10247e539f157b`.
- بسته Actions تا ۲۷ فوریه ۲۰۲۷ اعتبار دارد؛ مالک باید نسخه محلی نگه دارد.
- نصب واقعی روی دستگاه و عملکرد عملیاتی فرم هنوز تأیید نشده‌اند؛ قبل از انتشار بررسی شوند.

## برنامه مدیریت مستقل
- [سورس پروژه](https://github.com/kazeminiamohamad110-wq/moulla/tree/d5f450061438db6e7fbb4c78df0f6171172da5b5/manager-app)
- شناسه `ir.nahj.towhidkarbordi.manager`، نسخه 1.0.0، شماره 1.
- [اجرای ساخت و آزمون مستقل](https://github.com/kazeminiamohamad110-wq/moulla/actions/runs/46289358614)
- آزمون سیاست کلاینت، قرارداد Worker، ساخت APK، امضا، تطبیق گواهی، شناسه، نسخه و zipalign در اجرای 46289648177 (job build-manager) موفق شدند. آزمون مستقل شبکه زنده ناموفق است (preflight 404).
- [دانلود بسته APK مدیریت و سورس دقیق](https://github.com/kazeminiamohamad110-wq/moulla/actions/runs/46289648177/artifacts/15320689150) — نام APK: `PayeMenbareMola-Manager-v1.0.0.apk`؛ Commit ساخت: `a2e53711364e7bff94978a7dfff5d923f7418307`؛ اعتبار بسته تا ۲۷ فوریه ۲۰۲۷.
- [گزارش ساخت جدید](https://github.com/kazeminiamohamad110-wq/moulla/actions/runs/46289648177)؛ نصب واقعی و ورود مدیر هنوز تأیید نشده‌اند.
- ورود با رمز موجود پنل محتوا، مشاهده پیام‌ها، فیلتر و بایگانی؛ بدون حذف پیام یا تغییر مطالب آموزشی.
- ورود واقعی مالک و ارسال/دریافت پیام در Production هنوز آزمون نشده است. اعلان Push در این نسخه وجود ندارد.

## محافظت
- شاخه `main` و Commit نسخه ۱۵۳ بدون تغییر باقی مانده‌اند.
- هیچ Secret قبلی حذف یا جایگزین نشده است. فایل کلید و رمز در مخزن قرار ندارند.
- [پشتیبان پیش از اصلاح Workflow امضا](https://github.com/kazeminiamohamad110-wq/moulla/tree/backup/v153-before-signing-diagnostics-20261129)
- استقرار Cloudflare بدون مجوز و بررسی KV قبلی انجام نمی‌شود. در گزارش preflight قبلی سه Secret استقرار موجود نبودند؛ آزمون زنده در اجرای 46289358614 نشان داد manifest در دسترس است (۲ مطلب)، صندوق بدون ورود 401 و preflight فرم پیشنهادات 404 است. پس استقرار قابلیت جدید هنوز تأیید نشده و فرم برای انتشار عملیاتی آماده نیست.
