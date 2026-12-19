package org.finalfade1.wingassault.source;

import android.app.Activity;
import android.os.Build;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.content.res.Configuration;
import android.os.Bundle;
import android.os.Environment;
import android.content.Intent;
import android.net.Uri;
import android.util.Log;
import android.webkit.ConsoleMessage;
import java.io.OutputStream;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;
import org.json.JSONObject;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.nio.file.AtomicMoveNotSupportedException;

/** Offline original-source reconstruction host; not the proprietary Macromedia runtime. */
public final class MainActivity extends Activity {
    private static final String ASSET_PREFIX = "file:///android_asset/";
    private static final String SESSION_FILE = "WingAssault_CP91_Research_Session.json";
    private static final String JOURNAL_FILE = "WingAssault_CP93_Replay_Journal_RESEARCH.json";
    private static final int MAX_JOURNAL_BYTES = 4_000_000;
    private static final int MAX_SESSION_BYTES = 1_500_000;
    private static final int REQUEST_SOURCE_TRACE_CP192 = 1921;
    private static final int MAX_SOURCE_TRACE_BYTES = 8_000_000;
    private byte[] pendingSourceTrace;
    private WebView webView;

    @Override public void onCreate(Bundle saved) {
        super.onCreate(saved);
        webView = new WebView(this);
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage message) {
                // Only a bounded diagnostic string; never write full game state to logcat.
                if (message.messageLevel() == ConsoleMessage.MessageLevel.ERROR ||
                    message.messageLevel() == ConsoleMessage.MessageLevel.WARNING) {
                    String detail = message.message();
                    if (detail.length() > 480) detail = detail.substring(0, 480);
                    Log.w("WingAssaultCP192", "WebView " + message.messageLevel() +
                        " at " + message.lineNumber() + ": " + detail);
                }
                return super.onConsoleMessage(message);
            }
        });
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setAllowFileAccess(true);  // Read bundled file:///android_asset/ files.
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setDomStorageEnabled(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        // CP203: enable the original title cue at launch; the WebView remains offline.
        settings.setMediaPlaybackRequiresUserGesture(false);
        // JavaScript bridge is available only to the trusted offline document.
        // Deny navigation and resource access to other file origins and networks.
        webView.setWebViewClient(new WebViewClient() {
            private boolean permitted(String url) {
                if (url == null || !url.startsWith(ASSET_PREFIX)) return false;
                String path = url.substring(ASSET_PREFIX.length());
                if (path.isEmpty() || path.indexOf('%')>=0 || path.indexOf('\\')>=0
                    || path.indexOf('?')>=0 || path.indexOf('#')>=0) return false;
                for (String segment: path.split("/")) if (segment.equals("..") || segment.equals(".") || segment.isEmpty()) return false;
                return true;
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !permitted(request.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (permitted(request.getUrl().toString())) return null;
                return new WebResourceResponse("text/plain", "UTF-8", 403, "Blocked", null,
                    new ByteArrayInputStream(new byte[0]));
            }
        });
        webView.addJavascriptInterface(new DiagnosticExport(), "LocalDiagnosticExport");
        setContentView(webView);
        enterFullscreen();
        webView.loadUrl(ASSET_PREFIX + "game_cp202.html");
    }

    @SuppressWarnings("deprecation")
    private void enterFullscreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController bars = getWindow().getInsetsController();
            if (bars != null) {
                bars.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                bars.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) enterFullscreen();
    }

    @Override protected void onPause() {
        if (webView != null) {
            webView.evaluateJavascript("(window.GundamWingApp194&&window.GundamWingApp194.suspend(),window.GundamSourceGameCP192_UI&&window.GundamSourceGameCP192_UI.suspend())", null);
            webView.onPause();
        }
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (webView != null) webView.onResume(); // Does NOT enable or autoplay audio.
    }
    @Override public void onConfigurationChanged(Configuration next) {
        super.onConfigurationChanged(next);
        enterFullscreen();
        if (webView != null) webView.evaluateJavascript("window.dispatchEvent(new Event('resize'))", null);
    }
    @Override protected void onDestroy() {
        if (webView != null) {
            webView.removeJavascriptInterface("LocalDiagnosticExport");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode != REQUEST_SOURCE_TRACE_CP192) return;
        byte[] bytes = pendingSourceTrace;
        pendingSourceTrace = null;
        if (resultCode != RESULT_OK || bytes == null || data == null || data.getData() == null) return;
        Uri target = data.getData();
        try (OutputStream out = getContentResolver().openOutputStream(target, "w")) {
            if (out == null) throw new IllegalStateException("No output stream");
            out.write(bytes);
            out.flush();
            Toast.makeText(this, "CP192 trace saved (" + bytes.length + " bytes)", Toast.LENGTH_LONG).show();
        } catch (Exception ex) {
            Log.e("WingAssaultCP192", "User-selected trace export failed", ex);
            Toast.makeText(this, "Trace export failed: " + ex.getClass().getSimpleName(), Toast.LENGTH_LONG).show();
        }
    }
    private final class DiagnosticExport {
        /** Explicit user action only. Uses Android's Save dialog; no storage permission.
         * Legacy CP91/CP93 saveSession and saveJournal are unaffected. */
        @JavascriptInterface public boolean exportSourceTrace(String json) {
            try {
                if (json == null || json.length() > MAX_SOURCE_TRACE_BYTES) return false;
                byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
                if (bytes.length < 100 || bytes.length > MAX_SOURCE_TRACE_BYTES) return false;
                JSONObject payload = new JSONObject(json);
                // Keep historical CP192 trace acceptance, plus the distinct
                // CP202 callback-witness JSON payload emitted by wing_app202.
                // Neither format asserts certification by native Director 7.
                boolean cp192 = "FINALFADE1_WINGASSAULT_SOURCE_TRACE_CP192".equals(payload.optString("format"))
                    && payload.optInt("checkpoint") == 192 && payload.optBoolean("researchMode")
                    && !payload.optBoolean("directorRuntimeCertified")
                    && payload.optJSONObject("audit") != null
                    && payload.optJSONObject("sourceState") != null;
                boolean cp202 = payload.optInt("checkpoint") == 202
                    && payload.optJSONObject("controller") != null
                    && payload.optJSONObject("callbackWitness") != null
                    && payload.optJSONObject("presentation") != null
                    && payload.optJSONObject("eventClock") != null;
                if (!cp192 && !cp202) return false;
                runOnUiThread(() -> {
                    if (pendingSourceTrace != null) {
                        Toast.makeText(MainActivity.this, "Finish the current export first", Toast.LENGTH_SHORT).show();
                        return;
                    }
                    pendingSourceTrace = bytes;
                    Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("application/json");
                    intent.putExtra(Intent.EXTRA_TITLE, "Gundam_Source_Trace.json");
                    try { startActivityForResult(intent, REQUEST_SOURCE_TRACE_CP192); }
                    catch (Exception ex) {
                        pendingSourceTrace = null;
                        Log.e("WingAssaultCP192", "Android document picker not available", ex);
                        Toast.makeText(MainActivity.this, "No Android Save dialog available", Toast.LENGTH_LONG).show();
                    }
                });
                return true;
            } catch (Exception ex) { return false; }
        }

        @JavascriptInterface public boolean saveSession(String json) {
            try {
                if (json == null || json.length() > MAX_SESSION_BYTES) return false;
                byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
                if (bytes.length < 50 || bytes.length > MAX_SESSION_BYTES) return false;
                JSONObject obj = new JSONObject(json);
                if (!"FINALFADE1_WINGASSAULT_RESEARCH_SESSION".equals(obj.optString("format"))
                    || obj.optInt("version") != 91 || !obj.optBoolean("research_model_only")
                    || obj.optBoolean("director_runtime_captured")) return false;
                File output = new File(getFilesDir(), SESSION_FILE);
                File temporary = new File(getFilesDir(), SESSION_FILE + ".tmp");
                try (FileOutputStream stream = new FileOutputStream(temporary)) {
                    stream.write(bytes);stream.getFD().sync();
                }
                try {
                    Files.move(temporary.toPath(), output.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
                } catch (AtomicMoveNotSupportedException ignored) {
                    Files.move(temporary.toPath(), output.toPath(), StandardCopyOption.REPLACE_EXISTING);
                }
                return true;
            } catch (Exception e) { return false; }
        }
        /** Stores a CP93 research journal in app-private storage. UI must call explicitly. */
        @JavascriptInterface public boolean saveJournal(String json) {
            try {
                if (json == null || json.length() > MAX_JOURNAL_BYTES) return false;
                byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
                if (bytes.length < 50 || bytes.length > MAX_JOURNAL_BYTES) return false;
                JSONObject obj = new JSONObject(json);
                if (!"FINALFADE1_WINGASSAULT_EVENT_JOURNAL_CP93".equals(obj.optString("format"))
                    || !obj.optBoolean("researchModelOnly")
                    || obj.optBoolean("directorRuntimeCaptured")
                    || obj.optInt("sessionVersion") != 91) return false;
                org.json.JSONArray history = obj.optJSONArray("history");
                int cursor = obj.optInt("cursor", -1);
                if (history == null || history.length() < 1 || history.length() > 32
                    || cursor < 0 || cursor >= history.length()) return false;
                File output = new File(getFilesDir(), JOURNAL_FILE);
                File temporary = new File(getFilesDir(), JOURNAL_FILE + ".tmp");
                try (FileOutputStream stream = new FileOutputStream(temporary)) {
                    stream.write(bytes); stream.getFD().sync();
                }
                try {
                    Files.move(temporary.toPath(), output.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING);
                } catch (AtomicMoveNotSupportedException ignored) {
                    Files.move(temporary.toPath(), output.toPath(), StandardCopyOption.REPLACE_EXISTING);
                }
                return true;
            } catch (Exception e) { return false; }
        }
        @JavascriptInterface public String loadJournal() {
            try {
                File output = new File(getFilesDir(), JOURNAL_FILE);
                if (!output.isFile() || output.length() > MAX_JOURNAL_BYTES) return "";
                return new String(Files.readAllBytes(output.toPath()), StandardCharsets.UTF_8);
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public String loadSession() {
            try {
                File output = new File(getFilesDir(), SESSION_FILE);
                if (!output.isFile() || output.length() > MAX_SESSION_BYTES) return "";
                return new String(Files.readAllBytes(output.toPath()), StandardCharsets.UTF_8);
            } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public void savePng(String url, int frame) {
            try {
                if (url == null || frame < 1 || frame > 363 || !url.startsWith("data:image/png;base64,")) throw new IllegalArgumentException("Not PNG");
                byte[] bytes = Base64.decode(url.substring("data:image/png;base64,".length()), Base64.DEFAULT);
                if (bytes.length < 100 || bytes.length > 10 * 1024 * 1024) throw new IllegalArgumentException("Invalid PNG size");
                byte[] pngSig={(byte)137,80,78,71,13,10,26,10};
                for (int j=0;j<8;j++) if (bytes[j]!=pngSig[j]) throw new IllegalArgumentException("Invalid PNG signature");
                File dir = getExternalFilesDir(Environment.DIRECTORY_PICTURES);
                if (dir == null) throw new IllegalStateException("Pictures folder unavailable");
                File out = new File(dir, String.format(java.util.Locale.US, "CP93_Frame_%03d_DIAGNOSTIC.png", frame));
                try (FileOutputStream stream = new FileOutputStream(out)) { stream.write(bytes); }
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Saved diagnostic: " + out.getName(), Toast.LENGTH_LONG).show());
            } catch (Exception ex) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "Diagnostic export failed", Toast.LENGTH_LONG).show());
            }
        }
    }
}
