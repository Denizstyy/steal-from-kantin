package com.kantin.steal;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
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
import org.json.JSONArray;
import org.json.JSONObject;
import java.net.HttpURLConnection;
import java.net.URL;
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
        checkForUpdate();
    }


    // Oyunun kendisi APK'yı indirir; son kurulum onayını Android verir.
    private volatile java.io.File pendingApk;
    private boolean awaitingInstallPermission;

    private void checkForUpdate() {
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL("https://api.github.com/repos/Denizstyy/steal-from-kantin/releases/latest").openConnection();
                c.setRequestProperty("Accept", "application/vnd.github+json");
                c.setRequestProperty("User-Agent", "Steal-from-Kantin-Android-Updater");
                c.setConnectTimeout(10000); c.setReadTimeout(10000);
                if (c.getResponseCode() != 200) return;
                JSONObject release = new JSONObject(readStream(c.getInputStream()));
                String latest = release.optString("tag_name", "").replaceFirst("^v", "");
                if (compareVersions(latest, BuildConfig.VERSION_NAME) <= 0) return;
                JSONArray assets = release.optJSONArray("assets");
                String apkUrl = null;
                if (assets != null) for (int i = 0; i < assets.length(); i++) {
                    JSONObject a = assets.getJSONObject(i);
                    if (a.optString("name", "").matches("(?i)Steal-from-Kantin-v[0-9.]+\\.apk")) {
                        apkUrl = a.optString("browser_download_url", null); break;
                    }
                }
                if (apkUrl == null || apkUrl.isEmpty()) return;
                final String version = latest, download = apkUrl;
                runOnUiThread(() -> new AlertDialog.Builder(this).setTitle("Güncelleme bulundu")
                    .setMessage("Sürüm " + version + " bulundu. APK otomatik indirilsin mi?")
                    .setNegativeButton("Daha sonra", (d,w) -> d.dismiss())
                    .setPositiveButton("İndir ve yükle", (d,w) -> downloadAndInstall(download, version)).show());
            } catch (Exception e) { Log.w(TAG, "Güncelleme kontrolü: " + e.getMessage()); }
            finally { if (c != null) c.disconnect(); }
        }).start();
    }

    private String readStream(java.io.InputStream in) throws Exception {
        try (java.io.ByteArrayOutputStream out = new java.io.ByteArrayOutputStream()) {
            byte[] b = new byte[8192]; int n;
            while ((n = in.read(b)) != -1) out.write(b, 0, n);
            return out.toString("UTF-8");
        } finally { in.close(); }
    }

    private void downloadAndInstall(String apkUrl, String version) {
        new Thread(() -> {
            HttpURLConnection c = null;
            try {
                c = (HttpURLConnection) new URL(apkUrl).openConnection();
                c.setRequestProperty("User-Agent", "Steal-from-Kantin-Android-Updater");
                c.setConnectTimeout(15000); c.setReadTimeout(30000); c.connect();
                if (c.getResponseCode() != 200) throw new Exception("HTTP " + c.getResponseCode());
                java.io.File apk = new java.io.File(getExternalFilesDir(null), "Steal-from-Kantin-update.apk");
                try (java.io.InputStream in = c.getInputStream(); java.io.FileOutputStream out = new java.io.FileOutputStream(apk)) {
                    byte[] b = new byte[16384]; int n;
                    while ((n = in.read(b)) != -1) out.write(b, 0, n);
                    out.getFD().sync();
                }
                if (apk.length() < 1024 * 1024) throw new Exception("APK dosyası eksik görünüyor.");
                pendingApk = apk;
                runOnUiThread(() -> new AlertDialog.Builder(this).setTitle("İndirme tamamlandı")
                    .setMessage("Sürüm " + version + " kurulum için hazır.")
                    .setNegativeButton("Daha sonra", (d,w) -> d.dismiss())
                    .setPositiveButton("Kuruluma geç", (d,w) -> installDownloadedApk()).show());
            } catch (Exception e) {
                Log.e(TAG, "APK indirilemedi", e);
                runOnUiThread(() -> new AlertDialog.Builder(this).setTitle("Güncelleme hatası")
                    .setMessage(String.valueOf(e.getMessage())).setPositiveButton("Tamam", null).show());
            } finally { if (c != null) c.disconnect(); }
        }).start();
    }

    private void installDownloadedApk() {
        if (pendingApk == null || !pendingApk.exists()) return;
        if (android.os.Build.VERSION.SDK_INT >= 26 && !getPackageManager().canRequestPackageInstalls()) {
            awaitingInstallPermission = true;
            startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + getPackageName())));
            return;
        }
        new Thread(() -> {
            try {
                android.content.pm.PackageInstaller installer = getPackageManager().getPackageInstaller();
                android.content.pm.PackageInstaller.SessionParams params =
                    new android.content.pm.PackageInstaller.SessionParams(android.content.pm.PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                params.setAppPackageName(getPackageName());
                int id = installer.createSession(params);
                try (android.content.pm.PackageInstaller.Session session = installer.openSession(id);
                     java.io.InputStream in = new java.io.FileInputStream(pendingApk);
                     java.io.OutputStream out = session.openWrite("base.apk", 0, pendingApk.length())) {
                    byte[] b = new byte[16384]; int n;
                    while ((n = in.read(b)) != -1) out.write(b, 0, n);
                    session.fsync(out);
                    dinleKurulum();
                    Intent status = new Intent(KURULUM).setPackage(getPackageName());
                    android.app.PendingIntent pi = android.app.PendingIntent.getBroadcast(this, id, status,
                        android.app.PendingIntent.FLAG_UPDATE_CURRENT | android.app.PendingIntent.FLAG_MUTABLE);
                    session.commit(pi.getIntentSender());
                }
            } catch (Exception e) {
                Log.e(TAG, "Kurulum başlatılamadı", e);
                runOnUiThread(() -> new AlertDialog.Builder(this).setTitle("Kurulum başlatılamadı")
                    .setMessage("Güncelleme mevcut uygulamayla aynı imzalama anahtarını kullanmalı. " + e.getMessage())
                    .setPositiveButton("Tamam", null).show());
            }
        }).start();
    }

    private static final String KURULUM = "com.kantin.steal.INSTALL_STATUS";
    private android.content.BroadcastReceiver kurulum;

    /** Android kurulum onayını bu yayınla ister; onay ekranını açmazsak kurulum hiç başlamaz. */
    @SuppressLint("UnspecifiedRegisterReceiverFlag") // Android 13 öncesinde bu işaret yok.
    private void dinleKurulum() {
        if (kurulum != null) return;
        kurulum = new android.content.BroadcastReceiver() {
            @Override
            @SuppressWarnings("deprecation")
            public void onReceive(android.content.Context c, Intent i) {
                int durum = i.getIntExtra(android.content.pm.PackageInstaller.EXTRA_STATUS, android.content.pm.PackageInstaller.STATUS_FAILURE);
                if (durum == android.content.pm.PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    Intent onay = i.getParcelableExtra(Intent.EXTRA_INTENT);
                    if (onay != null) startActivity(onay);
                } else if (durum != android.content.pm.PackageInstaller.STATUS_SUCCESS
                        && durum != android.content.pm.PackageInstaller.STATUS_FAILURE_ABORTED && !isFinishing()) {
                    String neden = durum == android.content.pm.PackageInstaller.STATUS_FAILURE_CONFLICT
                        || durum == android.content.pm.PackageInstaller.STATUS_FAILURE_INCOMPATIBLE
                        ? "Yüklü oyun başka bir anahtarla imzalanmış. Bir kez kaldırıp yeniden kurman gerekiyor; kaldırınca bu telefondaki kayıt silinir."
                        : String.valueOf(i.getStringExtra(android.content.pm.PackageInstaller.EXTRA_STATUS_MESSAGE));
                    new AlertDialog.Builder(Main.this).setTitle("Güncelleme kurulamadı").setMessage(neden).setPositiveButton("Tamam", null).show();
                }
            }
        };
        android.content.IntentFilter f = new android.content.IntentFilter(KURULUM);
        if (android.os.Build.VERSION.SDK_INT >= 33) registerReceiver(kurulum, f, RECEIVER_NOT_EXPORTED);
        else registerReceiver(kurulum, f);
    }

    private int compareVersions(String a, String b) {
        String[] x = a.split("[.+-]"), y = b.split("[.+-]");
        for (int i = 0; i < Math.max(x.length, y.length); i++) {
            int p = i < x.length ? parseVersionPart(x[i]) : 0;
            int q = i < y.length ? parseVersionPart(y[i]) : 0;
            if (p != q) return p - q;
        }
        return 0;
    }

    private int parseVersionPart(String value) {
        try { return Integer.parseInt(value); } catch (Exception e) { return 0; }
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
                Uri uri = r.getUrl();
                String target = uri.toString();
                if (target.startsWith("file:///android_asset/")) return false;
                if (target.startsWith("https://github.com/Denizstyy/steal-from-kantin/releases/")) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); }
                    catch (Exception e) { Log.w(TAG, "güncelleme bağlantısı açılamadı: " + e.getMessage()); }
                }
                return true;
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
        // Kullanıcı Android'in bilinmeyen kaynak izni ekranından dönünce kurulumu sürdür.
        if (awaitingInstallPermission && pendingApk != null && pendingApk.exists()
                && android.os.Build.VERSION.SDK_INT >= 26
                && getPackageManager().canRequestPackageInstalls()) {
            awaitingInstallPermission = false;
            new android.os.Handler(getMainLooper()).postDelayed(this::installDownloadedApk, 350);
        }
    }

    @Override
    protected void onDestroy() {
        closeGame();
        if (kurulum != null) { unregisterReceiver(kurulum); kurulum = null; }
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
