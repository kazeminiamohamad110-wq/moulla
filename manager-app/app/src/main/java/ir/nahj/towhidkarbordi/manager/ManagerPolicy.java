package ir.nahj.towhidkarbordi.manager;

final class ManagerPolicy {
    static final String BASE = "https://pmm-content-updates.kazeminia-mohamad110.workers.dev";
    static final String LOGIN = "/api/manager/login";
    static final String LOGOUT = "/api/manager/logout";
    static final String INBOX = "/api/admin/feedback";
    static final String UPDATE = "/api/admin/feedback/status";
    static boolean allowed(String method, String path) {
        return ("POST".equals(method) && (LOGIN.equals(path)||LOGOUT.equals(path)||UPDATE.equals(path)))
            || ("GET".equals(method) && path.startsWith(INBOX+"?limit=50")
                && (path.equals(INBOX+"?limit=50") || path.startsWith(INBOX+"?limit=50&cursor=")));
    }
    static boolean status(String s) { return "new".equals(s)||"reviewed".equals(s)||"archived".equals(s); }
    static boolean key(String k) { return k!=null && k.matches("feedback:item:[0-9]{13}:[a-f0-9-]{36}"); }
    static boolean validSession(String t,long exp,long now) {
        return t!=null && t.length()>0 && t.length()<=4096 && t.matches("[A-Za-z0-9_-]+[.][A-Za-z0-9_-]+")
            && exp>now && exp<=now+7L*24*60*60*1000+60000;
    }
    static String statusLabel(String s) {
        switch(s) { case "new": return "جدید"; case "reviewed": return "بررسی‌شده"; case "archived": return "بایگانی"; default: return "نامشخص"; }
    }
    static String typeLabel(String s) {
        switch(s) { case "suggestion": return "پیشنهاد"; case "criticism": return "انتقاد"; case "issue": return "گزارش اشکال"; case "other": return "سایر"; default: return "پیام"; }
    }
}
