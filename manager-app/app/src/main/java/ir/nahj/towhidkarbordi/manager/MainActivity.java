package ir.nahj.towhidkarbordi.manager;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.SslErrorHandler;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebViewRenderProcess;
import android.webkit.WebViewRenderProcessClient;
import android.webkit.SafeBrowsingResponse;
import android.webkit.WebResourceResponse;
import android.webkit.WebChromeClient.FileChooserParams;
import android.net.http.SslError;
import android.widget.*;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public final class MainActivity extends Activity {
    private static final int GREEN=0xff16483e, INK=0xff182d27, PAPER=0xfff5f4ed;
    private static final int FILE_CHOOSER_REQUEST=7101, SAVE_TEXT_REQUEST=7102;
    private final ExecutorService io=Executors.newSingleThreadExecutor();
    private final FeedbackApi api=new FeedbackApi();
    private final LinkedHashMap<String,JSONObject> rows=new LinkedHashMap<>();
    private TokenVault vault;
    private String token,cursor,filter="all",pendingDownloadText;
    private boolean busy=false,hasMore=false,showingWeb=false;
    private LinearLayout root,list,actions;
    private TextView banner,summary;
    private Button loginButton,refreshButton,moreButton,logoutButton,homeButton;
    private EditText password;
    private WebView contentWebView;
    private ValueCallback<Uri[]> fileUploadCallback;

    private interface Work { JSONObject call() throws Exception; }
    private interface Done { void accept(JSONObject value) throws Exception; }

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().setFlags(WindowManager.LayoutParams.FLAG_SECURE,WindowManager.LayoutParams.FLAG_SECURE);
        getWindow().setStatusBarColor(GREEN);getWindow().setNavigationBarColor(GREEN);
        CookieManager.getInstance().setAcceptCookie(true);
        vault=new TokenVault(this);
        token=vault.load();
        if(token==null)showLogin();
        else applyCookie(token,()->showHome());
    }

    private int dp(float n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private LinearLayout column(){LinearLayout x=new LinearLayout(this);x.setOrientation(LinearLayout.VERTICAL);x.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);return x;}
    private LinearLayout horizontal(){LinearLayout x=new LinearLayout(this);x.setOrientation(LinearLayout.HORIZONTAL);x.setLayoutDirection(View.LAYOUT_DIRECTION_RTL);return x;}
    private GradientDrawable rounded(int color){GradientDrawable d=new GradientDrawable();d.setColor(color);d.setCornerRadius(dp(12));return d;}
    private TextView text(String s,int sp,int color,boolean bold){TextView v=new TextView(this);v.setText(s);v.setTextSize(sp);v.setTextColor(color);v.setTextDirection(View.TEXT_DIRECTION_FIRST_STRONG);if(bold)v.setTypeface(Typeface.DEFAULT,Typeface.BOLD);return v;}
    private void add(LinearLayout into,View v){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(-1,-2);p.bottomMargin=dp(10);into.addView(v,p);}
    private Button btn(String s,View.OnClickListener listener){Button b=new Button(this);b.setText(s);b.setTextSize(15);b.setAllCaps(false);b.setMinHeight(dp(48));b.setTextColor(Color.WHITE);b.setBackground(rounded(GREEN));b.setOnClickListener(listener);return b;}
    private void pair(LinearLayout line,Button a,Button b){LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(0,-2,1);p.setMarginEnd(dp(6));line.addView(a,p);line.addView(b,new LinearLayout.LayoutParams(0,-2,1));}
    private void triple(LinearLayout line,Button a,Button b,Button c){
        LinearLayout.LayoutParams p=new LinearLayout.LayoutParams(0,-2,1);p.setMarginEnd(dp(4));
        line.addView(a,p);line.addView(b,p);line.addView(c,new LinearLayout.LayoutParams(0,-2,1));
    }
    private LinearLayout screen(String sub){
        showingWeb=false;
        ScrollView scroll=new ScrollView(this);scroll.setFillViewport(true);scroll.setBackgroundColor(PAPER);
        root=column();root.setPadding(dp(16),dp(18),dp(16),dp(20));scroll.addView(root);setContentView(scroll);
        LinearLayout head=column();head.setPadding(dp(16),dp(18),dp(16),dp(12));head.setBackground(rounded(GREEN));
        add(head,text("مدیریت پای منبر مولا",23,Color.WHITE,true));add(head,text(sub,15,0xfff0d7a1,false));add(root,head);
        banner=text("",15,INK,false);banner.setVisibility(View.GONE);add(root,banner);
        return root;
    }
    private void note(String s){if(banner!=null){banner.setText(s);banner.setVisibility(s.isEmpty()?View.GONE:View.VISIBLE);}}
    private void applyCookie(String value,Runnable done){
        CookieManager cm=CookieManager.getInstance();cm.setAcceptCookie(true);
        String cookie="pmm_admin="+value+"; Path=/api; Max-Age=43200; Secure; HttpOnly; SameSite=Strict";
        cm.setCookie(ManagerPolicy.BASE+"/api",cookie,ok->{
            cm.flush();
            if(isDestroyed())return;
            if(!Boolean.TRUE.equals(ok))Toast.makeText(this,"نشست در مرورگر داخلی آماده نشد؛ در صورت نیاز دوباره وارد شوید.",Toast.LENGTH_LONG).show();
            if(done!=null)done.run();
        });
    }
    private void clearCookie(){
        CookieManager cm=CookieManager.getInstance();
        cm.setCookie(ManagerPolicy.BASE+"/api","pmm_admin=; Path=/api; Max-Age=0; Secure; HttpOnly; SameSite=Strict",ok->cm.flush());
    }
    private void disposeWebView(){
        if(contentWebView!=null){
            if(fileUploadCallback!=null){fileUploadCallback.onReceiveValue(null);fileUploadCallback=null;}
            contentWebView.stopLoading();contentWebView.loadUrl("about:blank");
            contentWebView.removeJavascriptInterface("PMMAndroid");contentWebView.destroy();contentWebView=null;
        }
        showingWeb=false;
    }

    private void showLogin(){
        disposeWebView();
        screen("ورود امن مدیر");
        add(root,text("ورود به مدیریت جامع",20,GREEN,true));
        add(root,text("با همان رمز مدیریت پنل وب وارد شوید. پس از ورود، هم مدیریت محتوا و هم صندوق پیشنهادات و انتقادات در دسترس خواهد بود.",15,INK,false));
        password=new EditText(this);password.setHint("رمز مدیریت");password.setSingleLine(true);
        password.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD);password.setSaveEnabled(false);
        add(root,password);loginButton=btn("ورود به پنل مدیریت",v->login());add(root,loginButton);
        add(root,text("رمز در APK قرار ندارد و نشست فقط به‌صورت رمزگذاری‌شده روی همین دستگاه نگهداری می‌شود.",13,INK,false));
        setBusy(busy);
    }

    private void showHome(){
        disposeWebView();
        screen("پنل جامع مالک — نسخه ۱٫۱");
        add(root,text("خوش آمدید",21,GREEN,true));
        add(root,text("مدیریت محتوا، صندوق پیام‌ها و آمار اختیاری استفاده از برنامه؛ هر سه بخش مستقل هستند.",15,INK,false));
        LinearLayout contentCard=column();contentCard.setBackground(rounded(Color.WHITE));contentCard.setPadding(dp(16),dp(14),dp(16),dp(14));
        add(contentCard,text("مدیریت محتوای برنامه",19,GREEN,true));
        add(contentCard,text("همان پنل وب قبلی، با همان فرم‌ها و امکانات: انتشار مطلب، مدیریت بخش‌ها، بارگذاری تصویر و کاور، ویرایش متن جلسه و حذف مطلب.",14,INK,false));
        add(contentCard,btn("ورود به مدیریت محتوا",v->openContentPanel()));add(root,contentCard);
        LinearLayout feedbackCard=column();feedbackCard.setBackground(rounded(Color.WHITE));feedbackCard.setPadding(dp(16),dp(14),dp(16),dp(14));
        add(feedbackCard,text("پیشنهادات و انتقادات کاربران",19,GREEN,true));
        add(feedbackCard,text("مشاهده پیام‌ها، اطلاعات تماس اختیاری، فیلتر پیام‌ها، علامت‌گذاری بررسی و بایگانی بدون حذف.",14,INK,false));
        add(feedbackCard,btn("ورود به صندوق پیام‌ها",v->openFeedback()));add(root,feedbackCard);
        LinearLayout analyticsCard=column();analyticsCard.setBackground(rounded(Color.WHITE));analyticsCard.setPadding(dp(16),dp(14),dp(16),dp(14));
        add(analyticsCard,text("آمار استفاده از برنامه",19,GREEN,true));
        add(analyticsCard,text("ورود روزانه، رتبه‌بندی بخش‌ها، نصب‌های فعال و دوره آفلاین؛ فقط آمار مشارکت‌کنندگان در ثبت اختیاری.",14,INK,false));
        add(analyticsCard,btn("مشاهده آمار",v->openAnalytics()));add(root,analyticsCard);
        add(root,btn("خروج امن از حساب مدیریت",v->confirmLogout()));
    }

    private void openAnalytics(){
        if(token==null){showLogin();return;}
        if(busy)return;
        disposeWebView();screen("آمار اختیاری استفاده");
        final LinearLayout target=root;
        LinearLayout toolbar=horizontal();
        homeButton=btn("خانه",v->showHome());refreshButton=btn("تازه‌سازی",v->openAnalytics());
        pair(toolbar,homeButton,refreshButton);add(root,toolbar);
        add(root,text("روز بر اساس ساعت ایران؛ نصب فعال یعنی نصب دارای ورود در ۳۰ روز اخیر. فقط دستگاه‌های مشارکت‌کننده شمارش می‌شوند.",13,INK,false));
        final LinearLayout report=column();add(root,report);
        final String session=token;
        task("در حال دریافت آمار…",()->api.analytics(session),data->{
            if(root!=target)return;
            note("");report.removeAllViews();
            add(report,text("تاریخ: "+data.optString("day"),16,GREEN,true));
            addMetric(report,"کل ورود امروز",data.getLong("dailyOpens"));
            addMetric(report,"نصب فعال (۳۰ روز)",data.getLong("activeInstalls"));
            addMetric(report,"تنظیم‌کنندگان فعال دوره (۳۰ روز)",data.getLong("courseConfiguredActiveInstalls"));
            addMetric(report,"فعالان دوره در ۳۰ روز",data.getLong("courseActiveInstalls"));
            addMetric(report,"فعالان دوره امروز",data.getLong("courseDailyActiveInstalls"));
            addRank(report,"پرکاربردترین بخش‌ها امروز",data.getJSONArray("dailySections"));
            addRank(report,"پرکاربردترین بخش‌ها از آغاز ثبت",data.getJSONArray("allTimeSections"));
            add(report,text("تعداد ورود در روزهای اخیر",17,GREEN,true));
            JSONArray series=data.getJSONArray("dailySeries");
            if(series.length()==0)add(report,text("هنوز آماری ثبت نشده است.",14,INK,false));
            for(int i=series.length()-1;i>=0;i--){
                JSONObject row=series.getJSONObject(i);
                add(report,text(row.getString("day")+"   |   "+row.getLong("opens"),15,INK,false));
            }
        },false);
    }
    private void addMetric(LinearLayout into,String label,long value){
        LinearLayout card=column();card.setPadding(dp(12),dp(10),dp(12),dp(10));card.setBackground(rounded(Color.WHITE));
        add(card,text(label,14,INK,false));add(card,text(String.format(new java.util.Locale("fa","IR"),"%,d",value),24,GREEN,true));add(into,card);
    }
    private String analyticsSection(String value){
        switch(value){case "nahj_audio":return "نهج‌البلاغه";case "towhid":return "توحید کاربردی";case "see_god":return "دیدن خدا در زندگی";case "kafi":return "کافی";case "videos":return "کلیپ‌ها";case "photo_quotes":return "عکس‌نوشته‌ها";case "guest_sentence_new":return "مهمان مولا";case "offline_course":return "دوره آفلاین";default:return "نامشخص";}
    }
    private void addRank(LinearLayout into,String title,JSONArray data)throws Exception{
        add(into,text(title,17,GREEN,true));
        if(data.length()==0){add(into,text("هنوز آماری ثبت نشده است.",14,INK,false));return;}
        for(int i=0;i<data.length();i++){
            JSONObject row=data.getJSONObject(i);
            add(into,text((i+1)+". "+analyticsSection(row.getString("section"))+"   |   "+row.getLong("visits"),15,INK,i==0));
        }
    }

    private void openFeedback(){
        if(token==null){showLogin();return;}
        showInbox();load(false);
    }

    private void openContentPanel(){
        if(token==null){showLogin();return;}
        disposeWebView();
        showingWeb=true;
        LinearLayout page=column();page.setBackgroundColor(PAPER);
        LinearLayout toolbar=horizontal();toolbar.setPadding(dp(8),dp(8),dp(8),dp(8));toolbar.setBackground(rounded(GREEN));
        Button back=btn("بازگشت",v->showHome());back.setTextSize(14);
        TextView heading=text("مدیریت محتوای پای منبر مولا",16,Color.WHITE,true);heading.setGravity(android.view.Gravity.CENTER_VERTICAL);
        toolbar.addView(back,new LinearLayout.LayoutParams(dp(92),dp(48)));
        toolbar.addView(heading,new LinearLayout.LayoutParams(0,-2,1));
        add(page,toolbar);
        contentWebView=new WebView(this);contentWebView.setBackgroundColor(PAPER);
        WebSettings settings=contentWebView.getSettings();
        settings.setJavaScriptEnabled(true);settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);settings.setAllowContentAccess(true);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);settings.setSupportMultipleWindows(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        if(Build.VERSION.SDK_INT>=Build.VERSION_CODES.O)settings.setSafeBrowsingEnabled(true);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(contentWebView,false);
        contentWebView.addJavascriptInterface(new AndroidBridge(),"PMMAndroid");
        contentWebView.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView view,WebResourceRequest request){
                Uri u=request.getUrl();
                return !("https".equalsIgnoreCase(u.getScheme())&&ManagerPolicy.BASE_HOST.equalsIgnoreCase(u.getHost()));
            }
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView view,String url){
                Uri u=Uri.parse(url);
                return !("https".equalsIgnoreCase(u.getScheme())&&ManagerPolicy.BASE_HOST.equalsIgnoreCase(u.getHost()));
            }
            @Override public void onReceivedSslError(WebView view,SslErrorHandler handler,SslError error){handler.cancel();}
            @Override public void onReceivedError(WebView view,WebResourceRequest request,WebResourceError error){
                if(request.isForMainFrame())runOnUiThread(()->Toast.makeText(MainActivity.this,"اتصال پنل محتوا برقرار نشد. اینترنت را بررسی کنید.",Toast.LENGTH_LONG).show());
            }
            @Override public void onPageFinished(WebView view,String url){
                super.onPageFinished(view,url);
                if(ManagerPolicy.BASE_HOST.equalsIgnoreCase(Uri.parse(url).getHost()))injectAndroidHelpers(view);
            }
        });
        contentWebView.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(fileUploadCallback!=null)fileUploadCallback.onReceiveValue(null);
                fileUploadCallback=callback;
                try{
                    Intent chooser=params.createIntent();
                    startActivityForResult(chooser,FILE_CHOOSER_REQUEST);
                    return true;
                }catch(ActivityNotFoundException e){
                    fileUploadCallback=null;callback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this,"انتخاب‌گر فایل در گوشی در دسترس نیست.",Toast.LENGTH_LONG).show();
                    return false;
                }
            }
            @Override public void onPermissionRequest(android.webkit.PermissionRequest request){request.deny();}
        });
        page.addView(contentWebView,new LinearLayout.LayoutParams(-1,0,1f));
        setContentView(page);
        contentWebView.loadUrl(ManagerPolicy.BASE+"/admin");
    }

    private void injectAndroidHelpers(WebView view){
        String js="(function(){"+
          "if(!window.__pmmAndroidFetchHooked){var oldFetch=window.fetch;window.fetch=function(input,init){var u=typeof input==='string'?input:(input&&input.url)||'';return oldFetch.call(this,input,init).then(function(r){try{var p=new URL(u,location.href).pathname;if(p==='/api/admin/logout'&&r.ok&&window.PMMAndroid)window.PMMAndroid.onWebLogout();}catch(e){}return r;});};window.__pmmAndroidFetchHooked=true;}"+
          "function bind(id,fn){var e=document.getElementById(id);if(!e||e.dataset.pmmAndroidBound==='1')return;e.dataset.pmmAndroidBound='1';e.addEventListener('click',function(ev){ev.preventDefault();ev.stopImmediatePropagation();fn();},true);}"+
          "bind('copy-clip-prompt',function(){var e=document.getElementById('clip-cover-prompt');if(e&&window.PMMAndroid)window.PMMAndroid.copyText(e.value);});"+
          "bind('copy-clip-cover-link',function(){var e=document.getElementById('clip-cover-url');if(e&&e.value&&window.PMMAndroid)window.PMMAndroid.copyText(e.value);});"+
          "bind('download-clip-prompt',function(){var e=document.getElementById('clip-cover-prompt');if(e&&window.PMMAndroid)window.PMMAndroid.downloadText('Moulla-Clip-Cover-Prompt.txt',e.value);});"+
          "})();";
        view.evaluateJavascript(js,null);
    }

    private final class AndroidBridge {
        @JavascriptInterface public void copyText(String value){
            if(value==null||value.length()>20000)return;
            runOnUiThread(()->{
                ClipboardManager cm=(ClipboardManager)getSystemService(CLIPBOARD_SERVICE);
                if(cm!=null){cm.setPrimaryClip(ClipData.newPlainText("متن پنل مدیریت",value));Toast.makeText(MainActivity.this,"متن کپی شد.",Toast.LENGTH_SHORT).show();}
            });
        }
        @JavascriptInterface public void downloadText(String name,String value){
            if(value==null||value.length()>128*1024)return;
            runOnUiThread(()->{
                pendingDownloadText=value;
                Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);intent.setType("text/plain");
                intent.putExtra(Intent.EXTRA_TITLE,"Moulla-Clip-Cover-Prompt.txt");
                try{startActivityForResult(intent,SAVE_TEXT_REQUEST);}
                catch(ActivityNotFoundException e){pendingDownloadText=null;Toast.makeText(MainActivity.this,"ذخیره فایل در گوشی در دسترس نیست.",Toast.LENGTH_LONG).show();}
            });
        }
        @JavascriptInterface public void onWebLogout(){
            runOnUiThread(()->{
                vault.clear();token=null;clearCookie();
                Toast.makeText(MainActivity.this,"از پنل مدیریت خارج شدید.",Toast.LENGTH_SHORT).show();
            });
        }
    }

    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data){
        super.onActivityResult(requestCode,resultCode,data);
        if(requestCode==FILE_CHOOSER_REQUEST){
            if(fileUploadCallback!=null){
                Uri[] result=resultCode==RESULT_OK?FileChooserParams.parseResult(resultCode,data):null;
                fileUploadCallback.onReceiveValue(result);fileUploadCallback=null;
            }
            return;
        }
        if(requestCode==SAVE_TEXT_REQUEST){
            String value=pendingDownloadText;pendingDownloadText=null;
            if(resultCode==RESULT_OK&&data!=null&&data.getData()!=null&&value!=null){
                try(OutputStream out=getContentResolver().openOutputStream(data.getData())){
                    if(out==null)throw new IllegalStateException("No output stream");
                    out.write(value.getBytes(StandardCharsets.UTF_8));
                    Toast.makeText(this,"فایل پرامپت ذخیره شد.",Toast.LENGTH_LONG).show();
                }catch(Exception e){Toast.makeText(this,"ذخیره فایل انجام نشد.",Toast.LENGTH_LONG).show();}
            }
        }
    }

    private void showInbox(){
        disposeWebView();
        screen("صندوق پیشنهادات و انتقادات");
        loginButton=null;password=null;
        actions=horizontal();
        homeButton=btn("خانه",v->showHome());refreshButton=btn("تازه‌سازی",v->load(false));logoutButton=btn("خروج",v->confirmLogout());
        triple(actions,homeButton,refreshButton,logoutButton);add(root,actions);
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

    private void setBusy(boolean b){
        busy=b;
        for(Button x:new Button[]{loginButton,homeButton,refreshButton,logoutButton,moreButton})if(x!=null)x.setEnabled(!b&&(x!=moreButton||hasMore));
    }
    private void task(String msg,Work work,Done done,boolean login){
        if(busy)return;setBusy(true);note(msg);
        io.execute(()->{
            try{JSONObject value=work.call();runOnUiThread(()->{if(isDestroyed())return;setBusy(false);try{done.accept(value);}catch(Exception e){note("پاسخ سرور قابل پردازش نیست.");}});}
            catch(Exception e){runOnUiThread(()->{if(isDestroyed())return;setBusy(false);failure(e,login);});}
        });
    }
    private void failure(Exception e,boolean login){
        int s=e instanceof FeedbackApi.Failure?((FeedbackApi.Failure)e).status:0;
        if(s==401&&!login){vault.clear();token=null;clearCookie();rows.clear();cursor=null;hasMore=false;showLogin();note("نشست پایان یافته است. دوباره وارد شوید.");return;}
        switch(s){
          case 401:note("رمز مدیریت درست نیست.");break;
          case 403:note("دسترسی مجاز نیست. تنظیمات سرور باید بررسی شود.");break;
          case 404:note("این بخش روی سرور فعال نیست یا پیام موجود نیست.");break;
          case 409:note("پیام تغییر کرده است؛ فهرست را تازه‌سازی کنید.");break;
          case 429:note("تعداد تلاش ورود بیش از حد مجاز است. بعداً دوباره تلاش کنید.");break;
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
            if(!"owner-admin".equals(r.optString("scope"))||!ManagerPolicy.validSession(t,exp,System.currentTimeMillis())){note("نشست نامعتبر است.");return;}
            boolean persisted=true;try{vault.save(t,exp);}catch(Exception e){persisted=false;}
            token=t;
            applyCookie(t,()->showHome());
            if(!persisted)Toast.makeText(this,"نشست فقط تا پایان اجرای برنامه در حافظه باقی می‌ماند.",Toast.LENGTH_LONG).show();
        },true);
    }

    private void load(boolean more){
        if(token==null){showLogin();return;}
        if(busy||(more&&!hasMore))return;
        final String t=token,c=more?cursor:null;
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
            final String t=token;setBusy(true);
            io.execute(()->{
                try{api.logout(t);}catch(Exception ignored){}
                runOnUiThread(()->{
                    if(isDestroyed())return;
                    vault.clear();token=null;rows.clear();cursor=null;hasMore=false;filter="all";clearCookie();showLogin();
                    note("از حساب مدیریت خارج شدید.");
                });
            });
        }).show();
    }

    @Override public void onBackPressed(){
        if(showingWeb&&contentWebView!=null){
            if(contentWebView.canGoBack())contentWebView.goBack();else showHome();
            return;
        }
        if(token!=null){showHome();return;}
        super.onBackPressed();
    }
    @Override protected void onDestroy(){disposeWebView();io.shutdownNow();super.onDestroy();}
}
