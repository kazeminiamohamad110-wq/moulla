package ir.nahj.towhidkarbordi.manager;
public class ManagerPolicyTest {
    private static void yes(boolean ok){if(!ok)throw new AssertionError();}
    public static void main(String[] args){
        long now=100000000;
        yes(ManagerPolicy.allowed("POST",ManagerPolicy.LOGIN));
        yes(ManagerPolicy.allowed("POST",ManagerPolicy.LOGOUT));
        yes(ManagerPolicy.allowed("POST",ManagerPolicy.UPDATE));
        yes(ManagerPolicy.allowed("GET",ManagerPolicy.INBOX+"?limit=50&cursor=abc%2Fdef"));
        yes(!ManagerPolicy.allowed("POST","/api/admin/delete"));
        yes(!ManagerPolicy.allowed("GET","/api/admin/state"));
        yes(!ManagerPolicy.allowed("POST",ManagerPolicy.INBOX));
        yes(ManagerPolicy.key("feedback:item:1234567890123:12345678-1234-1234-1234-123456789abc"));
        yes(!ManagerPolicy.key("manifest-v1"));yes(!ManagerPolicy.status("deleted"));
        yes(ManagerPolicy.status("new")&&ManagerPolicy.status("reviewed")&&ManagerPolicy.status("archived"));
        yes(ManagerPolicy.validSession("abcd.efgh",now+10000,now));
        yes(!ManagerPolicy.validSession("abcd.efgh",now-1,now));
        yes(!ManagerPolicy.validSession("abc\n.def",now+10000,now));
        yes(!ManagerPolicy.validSession("abc.def",now+8L*24*60*60*1000,now));
        System.out.println("PASS: manager endpoint scope, key/status policy and token lifetime");
    }
}
