package com.kantin.steal;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.os.Bundle;
import android.util.Log;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;

/** Oyunu uygulama paketindeki dosyalardan açan tek ekran. İnternet yalnızca arkadaşlarla oynarken kullanılır (js/ag.js). */
public class Main extends Activity {
    private static final String TAG = "Kantin";
    private static final String HOME = "file:///android_asset/index.html";
    private static final int MAX_REOPEN = 3;
    private WebView web;
    private int reopened;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        openGame();
    }

    @SuppressLint("SetJavaScriptEnabled") // Yalnızca paketin içindeki kendi kodumuz çalışır.
    private void openGame() {
        web = new WebView(this);
        web.setBackgroundColor(0xFF1D3A31);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);          // kayıt: localStorage
        s.setAllowFileAccess(false);           // android_asset yine açılır, cihaz dosyaları açılmaz
        s.setAllowContentAccess(false);
        s.setGeolocationEnabled(false);
        s.setTextZoom(100);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setUserAgentString(s.getUserAgentString() + " KantinApp/1");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                return !r.getUrl().toString().startsWith("file:///android_asset/");
            }

            @Override
            public void onPageFinished(WebView v, String url) {
                Log.i(TAG, "sayfa yuklendi");
            }

            @Override
            public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                // Sistem belleği boşaltmak için WebView'i kapattıysa çökmek yerine yeniden aç.
                Log.w(TAG, "cizim sureci kapandi, yeniden aciliyor");
                if (v != web) return true;
                closeGame();
                // Sürekli kapanıyorsa sonsuz döngüye girme; ne yapılacağını söyle.
                if (reopened++ < MAX_REOPEN) openGame(); else showBroken();
                return true;
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onConsoleMessage(ConsoleMessage m) {
                Log.i(TAG, m.messageLevel() + " " + m.message() + " @" + m.lineNumber());
                return true;
            }
        });
        setContentView(web);
        web.loadUrl(HOME);
    }

    private void showBroken() {
        TextView t = new TextView(this);
        t.setText(R.string.webview_broken);
        t.setTextSize(18);
        t.setTextColor(0xFFFFF4DC);
        t.setBackgroundColor(0xFF1D3A31);
        t.setGravity(Gravity.CENTER);
        t.setPadding(64, 32, 64, 32);
        setContentView(t);
    }

    private void closeGame() {
        if (web == null) return;
        ViewGroup p = (ViewGroup) web.getParent();
        if (p != null) p.removeView(web);
        web.destroy();
        web = null;
    }

    @SuppressWarnings("deprecation") // API 26-29 ile aynı kodu kullanmak için.
    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
            | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
            | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }

    @Override
    public void onWindowFocusChanged(boolean focus) {
        super.onWindowFocusChanged(focus);
        if (focus) immersive();
    }

    @Override
    protected void onPause() {
        // Zamanlayıcılar durmadan önce oyunu "Teneffüs" ekranına al.
        if (web != null) { web.evaluateJavascript("window.kantinPause && kantinPause()", null); web.onPause(); }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (web != null) web.onResume();
    }

    @Override
    protected void onDestroy() {
        closeGame();
        super.onDestroy();
    }

    @SuppressLint("GestureBackNavigation")
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("window.kantinBack ? kantinBack() : false", r -> { if (!"true".equals(r)) finish(); });
    }
}
