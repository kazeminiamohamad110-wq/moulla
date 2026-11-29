package ir.nahj.towhidkarbordi.manager;

import android.app.Activity;
import android.app.AlertDialog;
import android.os.Bundle;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.text.InputType;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.util.LinkedHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    private static final int GREEN=0xff16483e, INK=0xff182d27, PAPER=0xfff5f4ed, GOLD=0xffd6ac5e;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private final FeedbackApi api=new FeedbackApi();
    private final LinkedHashMap<String,JSONObject> rows=new LinkedHashMap<>();
    private TokenVault vault;
    private String token,cursor,filter="all";
    private boolean busy=false,hasMore=false;
    private LinearLayout root,list,actions;
    private TextView banner,summary;
    private Button loginButton,refreshButton,moreButton,logoutButton;
    private EditText password;
    private interface Work { JSONObject call() throws Exception; }
    private interface Done { void accept(JSONObject value) throws Exception; }
    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE,WindowManager.LayoutParams.FLAG_SECURE);
        getWindow().setStatusBarColor(GREEN);getWindow().setNavigationBarColor(GREEN);
        vault=new TokenVault(this); token=vault.load();
        if(token==null)showLogin();else{showInbox();load(false);}
    }
    private int dp(float n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private LinearLayout column(){LinearLayout x=new LinearLayout(this);x.setOrientation(LinearLayout.VERTICAL);x.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);return x;}
    private LinearLayout horizontal(){LinearLayout x=new LinearLayout(this);x.setOrientation(LinearLayout.HORIZONTAL);x.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);return x;}
    private GradientDrawable rounded(int color){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(12));return d;}
    private TextView text(String s,int sp,int color,boolean bold){TextView v=new TextView(this);v.setText(s);v.setTextSize(sp);v.setTextColor(color);v.setTextDirection(View.TEXT_DIRECTION_FIRST_STRONG);if(bold)v.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return v;}
    private void add(LinearLayout into,View v){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.bottomMargin=dp(10);into.addView(v,p);}
    private Button btn(String s,View.OnClickListener listener){Button b=new Button(this);b.setText(s);b.setTextSize(15);b.setAllCaps(false);b.setMinHeight(dp(48));b.setTextColor(Color.WHITE);b.setBackground(rounded(GREEN));b.setOnClickListener(listener);return b;}
    private void pair(LinearLayout line,Button a,Button b){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(0,-2,1);p.setMarginEnd(dp(6));line.addView(a,p);line.addView(b,new LinearLayout.LayoutParams(0,-2,1));}
    private LinearLayout screen(String sub){
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setBackgroundColor(PAPER);
        root=column();root.setPadding(dp(16),dp(18),dp(16),dp(20));scroll.addView(root);setContentView(scroll);
        LinearLayout head=column();head.setPadding(dp(16),dp(18),dp(16),dp(12));head.setBackground(rounded(GREEN));
        add(head,text("مدیریت پای منبر مولا",23,Color.WHITE,true));add(head,text(sub,15,0xfff0d7a1,false));add(root,head);
        banner=text("",15,INK,false);banner.setVisibility(View.GONE);add(root,banner);
        return root;
    }
    private void note(String s){if(banner!=null){banner.setText(s);banner.setVisibility(s.isEmpty()?View.GONE:View.VISIBLE);}}
    private void showLogin(){
        screen("صندوق خصوصی پیشنهادات و انتقادات");loginButton=null;refreshButton=null;moreButton=null;logoutButton=null;
        add(root,text("ورود مدیر",20,GREEN,true));
        add(root,text("رمز مدیریت محتوای قبلی خود را وارد کنید؛ نه رمز کلید امضای برنامه یا GitHub.",15,INK,false));
        password=new EditText(this);password.setHint("رمز مدیریت");password.setSingleLine(true);
        password.setInputType(InputType.TYPE_CLASS_TEXT|InputType.TYPE_TEXT_VARIATION_PASSWORD);password.setSaveEnabled(false);
        add(root,password);loginButton=btn("ورود به صندوق پیام‌ها",v->login());add(root,loginButton);
        add(root,text("رمز در گوشی ذخیره نمی‌شود. نشست در حافظه رمزگذاری‌شده دستگاه نگهداری می‌شود.",13,INK,false));setBusy(busy);
    }
    private void showInbox(){
        screen("پیام‌های کاربران • نسخه ۱٫۰");loginButton=null;password=null;
        actions=horizontal();refreshButton=btn("تازه‌سازی",v->load(false));logoutButton=btn("خروج امن",v->confirmLogout());pair(actions,refreshButton,logoutButton);add(root,actions);
        summary=text("",14,INK,false);add(root,summary);
        Spinner spinner=new Spinner(this);
        String[] labels={"همه پیام‌های دریافت‌شده","جدید","بررسی‌شده","بایگانی"};
        final String[] values={"all","new","reviewed","archived"};
        ArrayAdapter<String> adapter=new ArrayAdapter<>(this,android.R.layout.simple_spinner_dropdown_item,labels);spinner.setAdapter(adapter);
        add(root,spinner);
        spinner.setOnItemSelectedListener(new android.widget.AdapterView.OnItemSelectedListener(){
            public void onNothingSelected(android.widget.AdapterView<?> p){}
            public void onItemSelected(android.widget.AdapterView<?> p,View v,int n,long id){filter=values[n];render();}
        });
        list=column();add(root,list);moreButton=btn("دریافت پیام‌های بیشتر",v->load(true));add(root,moreButton);
        render();setBusy(busy);
    }
    private void setBusy(boolean b){busy=b;for(Button x:new Button[]{loginButton,refreshButton,logoutButton,moreButton})if(x!=null)x.setEnabled(!b&&(x!=moreButton||hasMore));}
    private void task(String msg,Work work,Done done,boolean login){
        if(busy)return;setBusy(true);note(msg);
        io.execute(()->{
            try{JSONObject value=work.call();runOnUiThread(()->{if(isDestroyed())return;setBusy(false);try{done.accept(value);}catch(Exception e){note("پاسخ سرور قابل پردازش نیست.");}});}
            catch(Exception e){runOnUiThread(()->{if(isDestroyed())return;setBusy(false);failure(e,login);});}
        });
    }
    private void failure(Exception e,boolean login){
        int s=e instanceof FeedbackApi.Failure?((FeedbackApi.Failure)e).status:0;
        if(s==401&&!login){vault.clear();token=null;rows.clear();cursor=null;hasMore=false;showLogin();note("نشست پایان یافته است. دوباره وارد شوید.");return;}
        switch(s){
          case 401:note("رمز مدیریت درست نیست.");break;
          case 403:note("دسترسی مجاز نیست. تنظیمات سرور باید بررسی شود.");break;
          case 404:note("این بخش روی سرور فعال نیست یا پیام موجود نیست.");break;
          case 409:note("پیام تغییر کرده است؛ فهرست را تازه‌سازی کنید.");break;
          case 429:note("تعداد تلاش زیاد است. بعداً دوباره امتحان کنید.");break;
          case 503:note("سامانه مدیریت هنوز آماده نیست یا موقتاً در دسترس نیست.");break;
          default:note("اتصال یا پاسخ سرور ناموفق بود. اینترنت را بررسی و دوباره تلاش کنید.");
        }
    }
    private void login(){
        if(busy||password==null)return;
        final String pass=password.getText().toString();if(pass.isEmpty()){note("رمز مدیریت را وارد کنید.");return;}
        password.setText("");
        task("در حال ورود…",()->api.login(pass),r->{
            String t=r.getString("token");long exp=r.getLong("expiresAt");
            if(!"feedback-manager".equals(r.optString("scope"))||!ManagerPolicy.validSession(t,exp,System.currentTimeMillis())){note("نشست نامعتبر است.");return;}
            boolean persisted=true;try{vault.save(t,exp);}catch(Exception e){persisted=false;vault.clear();}
            token=t;rows.clear();cursor=null;hasMore=false;filter="all";showInbox();load(false);
            if(!persisted)Toast.makeText(this,"نشست فقط تا بستن برنامه فعال است.",Toast.LENGTH_LONG).show();
        },true);
    }
    private void load(boolean more){
        if(token==null||busy||(more&&!hasMore))return;
        final String t=token, c=more?cursor:null;
        task("در حال دریافت پیام‌ها…",()->api.inbox(t,c),r->{
            JSONArray items=r.getJSONArray("items");if(!more)rows.clear();
            for(int i=0;i<items.length();i++){JSONObject item=items.optJSONObject(i);if(item!=null&&ManagerPolicy.key(item.optString("key"))&&ManagerPolicy.status(item.optString("status")))rows.put(item.optString("key"),item);}
            cursor=r.isNull("cursor")?null:r.optString("cursor",null);hasMore=r.optBoolean("hasMore")&&cursor!=null&&!cursor.isEmpty()&&!cursor.equals(c);
            render();setBusy(false);note("فهرست دریافت شد.");
        },false);
    }
    private String field(JSONObject o,String name,String empty){String v=o.optString(name,"");return v.isEmpty()||"null".equals(v)?empty:v;}
    private void render(){
        if(list==null||summary==null)return;list.removeAllViews();int shown=0,newCount=0;
        for(JSONObject row:rows.values()){
            String state=row.optString("status");if("new".equals(state))newCount++;
            if(!"all".equals(filter)&&!filter.equals(state))continue;shown++;
            LinearLayout card=column();card.setBackground(rounded(Color.WHITE));card.setPadding(dp(14),dp(12),dp(14),dp(12));
            add(card,text(ManagerPolicy.typeLabel(row.optString("type"))+" • "+ManagerPolicy.statusLabel(state),14,GREEN,true));
            add(card,text(field(row,"subject","بدون موضوع"),18,INK,true));
            TextView msg=text(field(row,"message",""),15,INK,false);msg.setMaxLines(3);msg.setEllipsize(android.text.TextUtils.TruncateAt.END);add(card,msg);
            add(card,text(field(row,"createdAt","").replace("T"," ").replace("Z"," UTC"),12,0xff526a61,false));
            add(card,btn("مشاهده و مدیریت پیام",v->{if(!busy)details(row);}));add(list,card);
        }
        summary.setText("دریافت‌شده: "+rows.size()+"  |  جدید: "+newCount+(hasMore?"  |  صفحات بیشتری وجود دارد":""));
        if(shown==0)add(list,text("پیامی برای نمایش در این فیلتر وجود ندارد.",16,INK,false));
        if(moreButton!=null){moreButton.setVisibility(hasMore?View.VISIBLE:View.GONE);moreButton.setEnabled(!busy&&hasMore);}
    }
    private void details(JSONObject r){
        if(busy||token==null)return;
        LinearLayout info=column();info.setPadding(dp(20),dp(14),dp(20),dp(12));
        add(info,text("نوع: "+ManagerPolicy.typeLabel(r.optString("type"))+"\nوضعیت: "+ManagerPolicy.statusLabel(r.optString("status")),16,GREEN,true));
        add(info,text("نام: "+field(r,"name","ناشناس")+"\nراه تماس: "+field(r,"contact","ثبت نشده")+"\nتاریخ: "+field(r,"createdAt","نامشخص")+"\nنسخه: "+field(r,"appVersion","نامشخص"),14,INK,false));
        TextView full=text(field(r,"message",""),17,INK,false);full.setTextIsSelectable(true);add(info,full);
        ScrollView scroll=new ScrollView(this);scroll.addView(info);
        String state=r.optString("status");
        AlertDialog.Builder dialog=new AlertDialog.Builder(this).setTitle(field(r,"subject","پیام کاربر")).setView(scroll).setNegativeButton("بستن",null);
        if(!"reviewed".equals(state))dialog.setPositiveButton("بررسی شد",(d,w)->change(r,"reviewed"));
        if(!"archived".equals(state))dialog.setNeutralButton("بایگانی",(d,w)->new AlertDialog.Builder(this).setMessage("این پیام بایگانی شود؟ اطلاعات حذف نمی‌شود.").setPositiveButton("بله",(a,b)->change(r,"archived")).setNegativeButton("انصراف",null).show());
        else dialog.setNeutralButton("بازگشت به جدید",(d,w)->change(r,"new"));
        AlertDialog win=dialog.create();if(win.getWindow()!=null)win.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);win.show();
    }
    private void change(JSONObject r,String state){
        String t=token,k=r.optString("key"),expected=field(r,"updatedAt",r.optString("createdAt"));
        task("در حال ثبت وضعیت…",()->api.update(t,k,state,expected),v->{
            JSONObject item=v.getJSONObject("item");if(!k.equals(item.optString("key"))||!state.equals(item.optString("status")))throw new IllegalStateException();
            rows.put(k,item);render();note("وضعیت پیام ثبت شد.");
        },false);
    }
    private void confirmLogout(){
        if(busy||token==null)return;
        new AlertDialog.Builder(this).setMessage("از حساب مدیریت خارج می‌شوید؟").setNegativeButton("انصراف",null).setPositiveButton("خروج",(d,w)->{
            final String t=token;vault.clear();token=null;rows.clear();cursor=null;hasMore=false;filter="all";showLogin();setBusy(true);note("در حال بستن نشست…");
            io.execute(()->{boolean ok=false;try{api.logout(t);ok=true;}catch(FeedbackApi.Failure e){ok=e.status==401;}catch(Exception ignored){}
                final boolean revoked=ok;runOnUiThread(()->{if(isDestroyed())return;setBusy(false);note(revoked?"خروج امن انجام شد.":"از گوشی خارج شدید؛ ابطال نشست روی سرور تأیید نشد.");});});
        }).show();
    }
    @Override protected void onDestroy(){io.shutdownNow();super.onDestroy();}
}
