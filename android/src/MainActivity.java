package io.github.albertbidjeke.soma;

import android.app.*;
import android.content.Intent;
import java.nio.charset.StandardCharsets;
import android.content.SharedPreferences;
import android.os.*;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.net.*;
import java.util.concurrent.Executors;
import java.util.concurrent.ExecutorService;
import javax.net.ssl.HttpsURLConnection;

public final class MainActivity extends Activity {
    private static final String ORIGIN = "https://soma.invalid/";
    private static final String CHANNEL =
        "https://raw.githubusercontent.com/AlbertBidjeke/soma/main/android/channel.soma";
    private static final int MAX = 1024 * 1024;
    private static final ExecutorService worker = Executors.newSingleThreadExecutor();
    private SharedPreferences prefs;
    private WebView web;
    private Content bundled, active, available;
    private byte[] key;
    private File cache;
    private boolean busy, foreground;
    private static long lastRendererFailure = -1;
    private long lastCheck = -1;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        prefs = getSharedPreferences("updates", MODE_PRIVATE);
        cache = new File(getFilesDir(), "channel.soma");
        try {
            key = Content.read(getAssets().open("updates.der"), 2048);
            bundled = Content.verify(Content.read(getAssets().open("channel.soma"), MAX), key);
        } catch (Exception e) {
            toast("Pacote inválido. Reinstale o Soma.");
            finish();
            return;
        }
        available = bundled;
        if (cache.isFile()) {
            try {
                Content saved = Content.verify(Content.read(new FileInputStream(cache), MAX), key);
                if (saved.revision > bundled.revision) available = saved;
            } catch (Exception e) {
                toast("A cópia local falhou na verificação. Usando a versão do APK.");
            }
        }
        web = new WebView(this);
        web.setBackgroundColor(0xff101216);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setUseWideViewPort(true);
        settings.setUserAgentString(settings.getUserAgentString() + " SomaAndroid/2 SomaHaptics");
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onJsAlert(WebView view, String url, String message, JsResult result) {
                result.confirm();
                view.post(() -> tools(message));
                return true;
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest req) {
                return true;
            }
            @Override public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (web != view) return true;
                disposeView();
                if (isFinishing() || isDestroyed()) return true;
                long now = SystemClock.elapsedRealtime();
                boolean retry = lastRendererFailure < 0 || now - lastRendererFailure > 120000;
                lastRendererFailure = now;
                if (retry) {
                    recreate();
                } else {
                    new AlertDialog.Builder(MainActivity.this)
                        .setTitle("Não foi possível abrir o treino")
                        .setMessage("Atualize o Android System WebView no celular e tente novamente. Seus dados continuam salvos.")
                        .setPositiveButton("Tentar novamente", (d,i) -> recreate())
                        .setNegativeButton("Fechar", (d,i) -> finish())
                        .setCancelable(false).show();
                }
                return true;
            }
            @Override public void onPageFinished(WebView view, String url) {
                if (active == bundled) return;
                view.evaluateJavascript("!!document.querySelector('main .hero') || !!document.querySelector('main .wrap')",
                    ready -> {
                        if (!"true".equals(ready) && active != bundled && !isDestroyed() && web == view) {
                            prefs.edit().putInt("skip", active.revision).apply();
                            toast("Voltando à versão do APK.");
                            render(bundled);
                        }
                    });
            }
        });
        FrameLayout root = new FrameLayout(this);
        root.addView(web);
        if (Build.VERSION.SDK_INT >= 35) {
            root.setOnApplyWindowInsetsListener((v, insets) -> {
                android.graphics.Insets edges = insets.getInsets(WindowInsets.Type.systemBars()
                    | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime());
                v.setPadding(edges.left, edges.top, edges.right, edges.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(root);
        render(available.revision == prefs.getInt("skip", -1) ? bundled : available);
    }

    private void render(Content page) {
        active = page;
        web.loadDataWithBaseURL(ORIGIN, page.html, "text/html", "UTF-8", null);
    }

    @Override protected void onResume() {
        super.onResume();
        foreground = true;
        if (web == null) return;
        web.onResume();
        if (prefs.getBoolean("auto", true) &&
                (lastCheck < 0 || SystemClock.elapsedRealtime() - lastCheck >= 900000))
            check(false);
    }

    @Override protected void onPause() {
        foreground = false;
        if (web != null) web.onPause();
        super.onPause();
    }

    private void disposeView() {
        if (web != null) {
            ((ViewGroup) web.getParent()).removeView(web);
            web.destroy();
            web = null;
        }
    }

    @Override protected void onDestroy() {
        disposeView();
        super.onDestroy();
    }

    @Override public void onBackPressed() {
        if (web == null) { finish(); return; }
        web.evaluateJavascript("!!document.querySelector('main .hero')", home -> {
            if (isDestroyed() || web == null) return;
            if ("true".equals(home)) moveTaskToBack(true);
            else web.evaluateJavascript("home()", null);
        });
    }

    private void tools(String command) {
        if (isDestroyed() || web == null) return;
        if (command.equals("soma:tap") || command.equals("soma:miss")) {
            android.os.Vibrator motor = getSystemService(android.os.Vibrator.class);
            if (motor != null && motor.hasVibrator()) {
                int ms = command.equals("soma:tap") ? 25 : 65;
                motor.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE));
            }
        } else if (command.equals("soma:updates")) {
            options();
        } else if (command.equals("soma:export") || command.equals("soma:import")) {
            boolean write = command.equals("soma:export");
            Intent chooser = new Intent(write ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType(write ? "application/json" : "*/*");
            if (write) chooser.putExtra(Intent.EXTRA_TITLE, "Soma-backup.json");
            try {
                startActivityForResult(chooser, write ? 81 : 82);
            } catch (android.content.ActivityNotFoundException ex) {
                toast("Use a opção de copiar texto.");
            }
        } else if (command.equals("soma:off")) {
            Reminder.store(this).edit().remove("alarm").apply();
            Reminder.schedule(this);
            getSystemService(NotificationManager.class).cancel(21);
        } else if (command.matches("soma:alarm:([01][0-9]|2[0-3]):[0-5][0-9]:[0-6]{1,7}:[012]")) {
            Reminder.store(this).edit().putString("alarm",command.substring("soma:alarm:".length())).apply();
            Reminder.schedule(this);
            if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                    != android.content.pm.PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[]{android.Manifest.permission.POST_NOTIFICATIONS}, 83);
            } else {
                reportPermission();
            }
        }
    }

    private void reportPermission() {
        boolean enabled = getSystemService(NotificationManager.class).areNotificationsEnabled();
        toast(enabled ? "Lembrete agendado." : "Ative as notificações do Soma nas configurações do Android.");
    }

    @Override public void onRequestPermissionsResult(int code, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(code, permissions, results);
        if (code == 83) reportPermission();
    }

    @Override protected void onActivityResult(int code, int result, Intent response) {
        super.onActivityResult(code, result, response);
        if (web == null || result != RESULT_OK || response == null || response.getData() == null) return;
        android.net.Uri uri = response.getData();
        if (!"content".equals(uri.getScheme())) return;
        if (code == 81) {
            web.evaluateJavascript("backupText()", encoded -> worker.execute(() -> {
                try {
                    Object value = new org.json.JSONTokener(encoded).nextValue();
                    if (!(value instanceof String)) throw new IOException();
                    byte[] data = ((String)value).getBytes(StandardCharsets.UTF_8);
                    if (data.length > 4000000) throw new IOException();
                    try (OutputStream out = getContentResolver().openOutputStream(uri,"wt")) {
                        out.write(data);
                    }
                    runOnUiThread(() -> toast("Backup salvo."));
                } catch (Exception ex) {
                    runOnUiThread(() -> toast("Falha ao salvar o backup."));
                }
            }));
        } else if (code == 82) {
            worker.execute(() -> {
                try {
                    byte[] bytes = Content.read(getContentResolver().openInputStream(uri),4000000);
                    String text = org.json.JSONObject.quote(new String(bytes, StandardCharsets.UTF_8));
                    runOnUiThread(() -> {
                        if (web != null) web.evaluateJavascript("previewBackup("+text+")",null);
                    });
                } catch (Exception ex) {
                    runOnUiThread(() -> toast("Não foi possível abrir o backup."));
                }
            });
        }
    }

    private void options() {
        CheckBox toggle = new CheckBox(this);
        toggle.setText("Atualizações automáticas");
        toggle.setChecked(prefs.getBoolean("auto", true));
        toggle.setOnCheckedChangeListener((v,on) -> prefs.edit().putBoolean("auto",on).apply());
        AlertDialog.Builder dialog = new AlertDialog.Builder(this)
            .setTitle("Atualizações do Soma")
            .setMessage("APK 4.7.0  ·  Conteúdo " + active.revision +
                "\n\nAo abrir o app, procure treinos e melhorias assinados no GitHub. Seu progresso fica neste celular.")
            .setView(toggle)
            .setNegativeButton("Fechar", null)
            .setPositiveButton("Verificar agora", (d,i) -> check(true));
        if (active != bundled) dialog.setNeutralButton("Restaurar original", (d,i) -> {
            prefs.edit().putInt("skip", active.revision).apply();
            render(bundled);
        });
        dialog.show();
    }

    private void check(boolean manual) {
        if (busy) {
            if (manual) toast("Verificação em andamento.");
            return;
        }
        busy = true;
        lastCheck = SystemClock.elapsedRealtime();
        if (manual) toast("Verificando atualizações…");
        worker.execute(() -> {
            try {
                HttpsURLConnection conn = (HttpsURLConnection) URI.create(CHANNEL).toURL().openConnection();
                conn.setUseCaches(false);
                conn.setInstanceFollowRedirects(false);
                conn.setConnectTimeout(8000);
                conn.setReadTimeout(15000);
                byte[] data;
                try {
                    if (conn.getResponseCode() != 200) throw new IOException("GitHub");
                    data = Content.read(conn.getInputStream(), MAX);
                } finally {
                    conn.disconnect();
                }
                Content page = Content.verify(data, key);
                if (page.revision > available.revision && (manual || prefs.getBoolean("auto",true))) {
                    File temp = new File(getFilesDir(), "pending");
                    try (FileOutputStream out = new FileOutputStream(temp)) {
                        out.write(data);
                        out.getFD().sync();
                    }
                    if (!temp.renameTo(cache)) throw new IOException("Storage");
                    available = page;
                }
                runOnUiThread(() -> complete(manual));
            } catch (Exception e) {
                runOnUiThread(() -> {
                    busy = false;
                    if (manual && !isDestroyed()) toast("Não foi possível validar a atualização. Sua versão foi mantida.");
                });
            }
        });
    }

    private void complete(boolean manual) {
        busy = false;
        if (isDestroyed() || web == null) return;
        if (available.revision <= active.revision) {
            if (manual) toast("Você já está com a versão mais recente.");
            return;
        }
        if (!manual && (!prefs.getBoolean("auto", true) || available.revision == prefs.getInt("skip", -1))) return;
        if (manual) prefs.edit().remove("skip").apply();
        if (!foreground) return;
        web.evaluateJavascript("!!document.querySelector('main .hero') && !document.activeElement.matches('select,input')", home -> {
            if (isDestroyed() || web == null) return;
            if ("true".equals(home)) {
                render(available);
                toast("Soma atualizado para o conteúdo " + active.revision + ".");
            } else {
                toast("Atualização salva. Ela será usada na próxima abertura do app.");
            }
        });
    }

    private void toast(String message) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show();
    }
}
