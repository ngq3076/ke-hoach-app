package vn.kehoach.thunhac;

import android.annotation.SuppressLint;
import android.app.ActivityManager;
import android.app.NotificationManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.PowerManager;
import android.os.SystemClock;
import android.provider.Settings;
import android.service.notification.StatusBarNotification;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** Đo giờ nổ thật của nhắc và đọc những cài đặt của máy có thể chặn nhắc. */
@CapacitorPlugin(name = "DoNhac")
public class DoNhacPlugin extends Plugin {

    /** Các thông báo của app còn trên thanh trạng thái, kèm lúc hệ thống đưa lên. */
    @PluginMethod
    public void dangHien(PluginCall call) {
        NotificationManager manager = getContext().getSystemService(NotificationManager.class);
        JSArray list = new JSArray();
        for (StatusBarNotification shown : manager.getActiveNotifications()) {
            JSObject item = new JSObject();
            item.put("id", shown.getId());
            item.put("luc", shown.getPostTime());
            item.put("kenh", shown.getNotification().getChannelId());
            list.put(item);
        }
        JSObject result = new JSObject();
        result.put("nhac", list);
        call.resolve(result);
    }

    @PluginMethod
    public void may(PluginCall call) {
        PowerManager power = getContext().getSystemService(PowerManager.class);
        ActivityManager activities = getContext().getSystemService(ActivityManager.class);
        JSObject result = new JSObject();
        result.put("hang", Build.MANUFACTURER);
        result.put("ten", Build.MODEL);
        result.put("android", Build.VERSION.RELEASE);
        result.put("khongGioiHanPin", power.isIgnoringBatteryOptimizations(getContext().getPackageName()));
        result.put("chanChayNen", Build.VERSION.SDK_INT >= Build.VERSION_CODES.P && activities.isBackgroundRestricted());
        result.put("moMay", System.currentTimeMillis() - SystemClock.elapsedRealtime());
        call.resolve(result);
    }

    // App cài thẳng, không lên Google Play, nên được hỏi trực tiếp quyền này.
    @SuppressLint("BatteryLife")
    @PluginMethod
    public void xinKhongGioiHanPin(PluginCall call) {
        open(call, new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, appUri()));
    }

    @PluginMethod
    public void moCaiDatApp(PluginCall call) {
        open(call, new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, appUri()));
    }

    private Uri appUri() {
        return Uri.parse("package:" + getContext().getPackageName());
    }

    private void open(PluginCall call, Intent intent) {
        try {
            getActivity().startActivity(intent);
            call.resolve();
        } catch (android.content.ActivityNotFoundException missing) {
            call.reject("Máy không có màn cài đặt này");
        }
    }
}
