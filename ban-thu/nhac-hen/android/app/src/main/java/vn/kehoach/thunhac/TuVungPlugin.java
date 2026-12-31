package vn.kehoach.thunhac;

import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.lang.ref.WeakReference;

/** Cầu nối giữa app và phần từ vựng ngoài app. */
@CapacitorPlugin(name = "TuVung")
public class TuVungPlugin extends Plugin {

    private static WeakReference<TuVungPlugin> dangMo = new WeakReference<>(null);

    @Override
    public void load() {
        dangMo = new WeakReference<>(this);
        moTu(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent i) {
        super.handleOnNewIntent(i);
        moTu(i);
    }

    /** Chạm vào thông báo hoặc widget: báo cho app mở đúng từ. Mở lại từ danh sách gần đây thì không nhảy lần nữa. */
    private void moTu(Intent i) {
        if (i == null || !i.hasExtra(TuVung.DUONG)) return;
        boolean tuGanDay = (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0;
        if (!tuGanDay) notifyListeners("mo", new JSObject().put("duong", i.getStringExtra(TuVung.DUONG)).put("tu", i.getStringExtra("tu")), true);
        i.removeExtra(TuVung.DUONG);
    }

    /** Bấm trên thông báo nổi trong lúc app đang mở: app gộp ngay. */
    static void baoCoTra() {
        TuVungPlugin p = dangMo.get();
        if (p != null) p.notifyListeners("tra", new JSObject());
    }

    @PluginMethod
    public void lay(PluginCall call) {
        JSObject ra = new JSObject();
        ra.put("tra", TuVung.mang(getContext(), "tra"));
        ra.put("gui", TuVung.mang(getContext(), "gui"));
        ra.put("hen", TuVung.cat(getContext()).getLong("hen", 0));
        ra.put("widget", AppWidgetManager.getInstance(getContext()).getAppWidgetIds(widget()).length);
        call.resolve(ra);
    }

    @PluginMethod
    public void dat(PluginCall call) {
        TuVung.dat(getContext(), call.getObject("goi", new JSObject()).toString(), call.getData().optLong("daGop"));
        call.resolve();
    }

    @PluginMethod
    public void themWidget(PluginCall call) {
        AppWidgetManager w = AppWidgetManager.getInstance(getContext());
        if (!w.isRequestPinAppWidgetSupported() || !w.requestPinAppWidget(widget(), null, null)) {
            call.reject("Giữ ngón tay trên màn hình chính rồi chọn Widget");
            return;
        }
        call.resolve();
    }

    private ComponentName widget() {
        return new ComponentName(getContext(), TuVungWidget.class);
    }
}
