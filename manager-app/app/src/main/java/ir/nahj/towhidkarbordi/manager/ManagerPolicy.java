package ir.nahj.towhidkarbordi.manager;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

final class ManagerPolicy {
    static final String BASE = "https://pmm-content-updates.kazeminia-mohamad110.workers.dev";
    static final String BASE_HOST = "pmm-content-updates.kazeminia-mohamad110.workers.dev";
    static final String LOGIN = "/api/login";
    static final String LOGOUT = "/api/admin/logout";
    static final String INBOX = "/api/admin/feedback";
    static final String UPDATE = "/api/admin/feedback/status";
    static final String ANALYTICS = "/api/analytics/report";

    static boolean allowed(String method,String path) {
        return ("POST".equals(method)&&(LOGIN.equals(path)||LOGOUT.equals(path)||UPDATE.equals(path)))
            ||("GET".equals(method)&&ANALYTICS.equals(path))
            ||("GET".equals(method)&&path.startsWith(INBOX+"?limit=50")
                &&(path.equals(INBOX+"?limit=50")||path.startsWith(INBOX+"?limit=50&cursor=")));
    }
    static boolean status(String s){return "new".equals(s)||"reviewed".equals(s)||"archived".equals(s);}
    static boolean key(String k){return k!=null&&k.matches("feedback:item:[0-9]{13}:[a-f0-9-]{36}");}

    static long sessionExpiry(String token){
        try{
            if(token==null||!token.matches("[A-Za-z0-9_-]+[.][A-Za-z0-9_-]+"))return -1;
            String[] parts=token.split("\\.",-1);
            String payload=new String(Base64.getUrlDecoder().decode(parts[0]),StandardCharsets.UTF_8);
            Matcher m=Pattern.compile("\"exp\"\\s*:\\s*(\\d+)").matcher(payload);
            return m.find()?Long.parseLong(m.group(1)):-1;
        }catch(Exception e){return -1;}
    }
    static boolean validSession(String token,long exp,long now){
        if(token==null||!token.matches("[A-Za-z0-9_-]+[.][A-Za-z0-9_-]+"))return false;
        try{
            String[] parts=token.split("\\.",-1);
            String payload=new String(Base64.getUrlDecoder().decode(parts[0]),StandardCharsets.UTF_8);
            if(payload.contains("\"scope\""))return false;
            long actual=sessionExpiry(token);
            return actual==exp&&exp>now&&exp<=now+12L*60*60*1000+60000;
        }catch(Exception e){return false;}
    }
    static String statusLabel(String s){
        switch(s){case "new":return "جدید";case "reviewed":return "بررسی‌شده";case "archived":return "بایگانی";default:return "نامشخص";}
    }
    static String typeLabel(String s){
        switch(s){case "suggestion":return "پیشنهاد";case "criticism":return "انتقاد";case "issue":return "گزارش اشکال";case "other":return "سایر";default:return "پیام";}
    }
}
