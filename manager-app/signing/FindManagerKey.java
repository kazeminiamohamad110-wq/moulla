import java.nio.file.*;
import java.security.*;
import java.util.*;
class FindManagerKey {
    public static void main(String[] args)throws Exception{
        char[] pass=System.getenv("STORE_PASSWORD").toCharArray();
        char[] kp=System.getenv("KEY_PASSWORD").toCharArray();
        KeyStore ks=KeyStore.getInstance("PKCS12");
        try(var in=Files.newInputStream(Path.of(args[0]))){ks.load(in,pass);}
        String found=null;
        for(var a=ks.aliases();a.hasMoreElements();){
            String alias=a.nextElement();
            if(!ks.isKeyEntry(alias)||ks.getCertificate(alias)==null)continue;
            String digest=HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(ks.getCertificate(alias).getEncoded()));
            if(digest.equals(args[1])){
                if(found!=null||!(ks.getKey(alias,kp) instanceof PrivateKey)||alias.contains("\n")||alias.contains("\r"))throw new IllegalStateException("Invalid matching key");
                found=alias;
            }
        }
        Arrays.fill(pass,'\0');Arrays.fill(kp,'\0');
        if(found==null)throw new IllegalStateException("Owner certificate not found");
        System.out.print(found);
    }
}
