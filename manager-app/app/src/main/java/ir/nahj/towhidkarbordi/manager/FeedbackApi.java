package ir.nahj.towhidkarbordi.manager;

import org.json.JSONObject;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.URL;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;

final class FeedbackApi {
    static final class Failure extends Exception {
        final int status;
        Failure(int s) { super("HTTP "+s); status=s; }
    }
    JSONObject login(String password) throws Exception {
        return request("POST",ManagerPolicy.LOGIN,null,new JSONObject().put("password",password));
    }
    JSONObject inbox(String token,String cursor) throws Exception {
        String path=ManagerPolicy.INBOX+"?limit=50";
        if(cursor!=null&&!cursor.isEmpty()){
            if(cursor.length()>2048)throw new IllegalArgumentException();
            path+="&cursor="+URLEncoder.encode(cursor,"UTF-8");
        }
        return request("GET",path,token,null);
    }
    JSONObject update(String token,String key,String status,String expected) throws Exception {
        if(!ManagerPolicy.key(key)||!ManagerPolicy.status(status)||expected==null||expected.isEmpty())throw new IllegalArgumentException();
        return request("POST",ManagerPolicy.UPDATE,token,new JSONObject().put("key",key).put("status",status).put("expectedUpdatedAt",expected));
    }
    void logout(String token) throws Exception { request("POST",ManagerPolicy.LOGOUT,token,new JSONObject()); }
    private JSONObject request(String method,String path,String token,JSONObject body) throws Exception {
        if(!ManagerPolicy.allowed(method,path))throw new IllegalArgumentException();
        if(!path.equals(ManagerPolicy.LOGIN)&&(token==null||token.isEmpty()))throw new Failure(401);
        HttpsURLConnection c=(HttpsURLConnection)new URL(ManagerPolicy.BASE+path).openConnection();
        try{
            c.setRequestMethod(method); c.setConnectTimeout(15000); c.setReadTimeout(25000);
            c.setInstanceFollowRedirects(false); c.setUseCaches(false);
            c.setRequestProperty("Accept","application/json");
            c.setRequestProperty("Cache-Control","no-store");
            if(token!=null)c.setRequestProperty("Authorization","Bearer "+token);
            if(body!=null){
                byte[] data=body.toString().getBytes(StandardCharsets.UTF_8);
                c.setDoOutput(true); c.setRequestProperty("Content-Type","application/json; charset=UTF-8");
                c.setFixedLengthStreamingMode(data.length);
                try(java.io.OutputStream out=c.getOutputStream()){out.write(data);}
            }
            int code=c.getResponseCode();
            if(code<200||code>=300)throw new Failure(code);
            String ct=c.getContentType(); if(ct==null||!ct.toLowerCase(java.util.Locale.ROOT).contains("application/json"))throw new Failure(502);
            ByteArrayOutputStream buf=new ByteArrayOutputStream();
            try(InputStream in=c.getInputStream()){
                byte[] b=new byte[4096]; int n;
                while((n=in.read(b))!=-1){if(buf.size()+n>2*1024*1024)throw new Failure(502);buf.write(b,0,n);}
            }
            JSONObject json=new JSONObject(new String(buf.toByteArray(),StandardCharsets.UTF_8));
            if(!json.optBoolean("ok",false))throw new Failure(502);
            return json;
        }finally{c.disconnect();}
    }
}
