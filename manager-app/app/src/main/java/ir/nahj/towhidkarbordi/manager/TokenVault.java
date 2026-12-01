package ir.nahj.towhidkarbordi.manager;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;
import java.security.KeyStore;
import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

final class TokenVault {
    private static final String ALIAS="pmm.manager.session.v1";
    private final SharedPreferences prefs;
    TokenVault(Context c){prefs=c.getSharedPreferences("session_private",Context.MODE_PRIVATE);}
    private SecretKey key(boolean create)throws Exception{
        KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);
        if(ks.containsAlias(ALIAS))return (SecretKey)ks.getKey(ALIAS,null);
        if(!create)throw new IllegalStateException();
        KeyGenerator gen=KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES,"AndroidKeyStore");
        gen.init(new KeyGenParameterSpec.Builder(ALIAS,KeyProperties.PURPOSE_ENCRYPT|KeyProperties.PURPOSE_DECRYPT)
          .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
          .setKeySize(256).setRandomizedEncryptionRequired(true).build());
        return gen.generateKey();
    }
    void save(String token,long exp)throws Exception{
        Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.ENCRYPT_MODE,key(true));
        byte[] data=new JSONObject().put("token",token).put("exp",exp).toString().getBytes(StandardCharsets.UTF_8);
        if(!prefs.edit().putString("iv",Base64.encodeToString(c.getIV(),Base64.NO_WRAP))
             .putString("ciphertext",Base64.encodeToString(c.doFinal(data),Base64.NO_WRAP)).commit())throw new IllegalStateException();
    }
    String load(){
        try{
            String iv=prefs.getString("iv",null),ct=prefs.getString("ciphertext",null);if(iv==null||ct==null)return null;
            Cipher c=Cipher.getInstance("AES/GCM/NoPadding");c.init(Cipher.DECRYPT_MODE,key(false),new GCMParameterSpec(128,Base64.decode(iv,Base64.NO_WRAP)));
            JSONObject v=new JSONObject(new String(c.doFinal(Base64.decode(ct,Base64.NO_WRAP)),StandardCharsets.UTF_8));
            String t=v.getString("token");long exp=v.getLong("exp");
            if(ManagerPolicy.validSession(t,exp,System.currentTimeMillis()))return t;
        }catch(Exception ignored){}
        clear();return null;
    }
    void clear(){prefs.edit().clear().commit();try{KeyStore ks=KeyStore.getInstance("AndroidKeyStore");ks.load(null);ks.deleteEntry(ALIAS);}catch(Exception ignored){}}
}
