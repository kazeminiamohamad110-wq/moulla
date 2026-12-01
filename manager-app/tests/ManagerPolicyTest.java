package ir.nahj.towhidkarbordi.manager;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
public class ManagerPolicyTest {
    private static void yes(boolean ok){if(!ok)throw new AssertionError();}
    private static String token(String payload){
        return Base64.getUrlEncoder().withoutPadding().encodeToString(payload.getBytes(StandardCharsets.UTF_8))+".c2lnbmF0dXJl";
    }
    public static void main(String[] args){
        long now=100000000L, exp=now+10000;
        yes(ManagerPolicy.allowed("POST",ManagerPolicy.LOGIN));
        yes(ManagerPolicy.allowed("POST",ManagerPolicy.LOGOUT));
        yes(ManagerPolicy.allowed("POST",ManagerPolicy.UPDATE));
        yes(ManagerPolicy.allowed("GET",ManagerPolicy.INBOX+"?limit=50&cursor=abc%2Fdef"));
        yes(!ManagerPolicy.allowed("POST","/api/manager/login"));
        yes(!ManagerPolicy.allowed("POST","/api/admin/delete"));
        yes(!ManagerPolicy.allowed("GET","/api/admin/state"));
        yes(ManagerPolicy.allowed("GET",ManagerPolicy.ANALYTICS));
        yes(!ManagerPolicy.allowed("POST",ManagerPolicy.ANALYTICS));
        yes(!ManagerPolicy.allowed("GET",ManagerPolicy.ANALYTICS+"?raw=true"));
        yes(!ManagerPolicy.allowed("POST",ManagerPolicy.INBOX));
        yes(ManagerPolicy.key("feedback:item:1234567890123:12345678-1234-1234-1234-123456789abc"));
        yes(!ManagerPolicy.key("manifest-v1"));yes(!ManagerPolicy.status("deleted"));
        yes(ManagerPolicy.status("new")&&ManagerPolicy.status("reviewed")&&ManagerPolicy.status("archived"));
        String owner=token("{\"exp\":"+exp+",\"nonce\":\"123\"}");
        yes(ManagerPolicy.sessionExpiry(owner)==exp);
        yes(ManagerPolicy.validSession(owner,exp,now));
        yes(!ManagerPolicy.validSession(owner,exp,exp));
        yes(!ManagerPolicy.validSession(token("{\"exp\":"+exp+",\"scope\":\"feedback-manager\"}"),exp,now));
        long tooLong=now+13L*60*60*1000;
        yes(!ManagerPolicy.validSession(token("{\"exp\":"+tooLong+",\"nonce\":\"123\"}"),tooLong,now));
        yes(!ManagerPolicy.validSession("abc.def",exp,now));
        System.out.println("PASS: owner cookie session, web panel scope, inbox endpoints and token lifetime");
    }
}
