package vn.kehoach.thunhac;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.lang.ref.WeakReference;

/** Cầu nối giữa app và nhắc lịch, việc, mốc. */
@CapacitorPlugin(name = "NhacViec")
public class NhacViecPlugin extends Plugin {

    private static WeakReference<NhacViecPlugin> dangMo = new WeakReference<>(null);

    @Override
    public void load() {
        dangMo = new WeakReference<>(this);
    }

    /** Bấm nút trong lúc app đang mở: app gộp ngay. */
    static void baoCoTra() {
        NhacViecPlugin p = dangMo.get();
        if (p != null) p.notifyListeners("tra", new JSObject());
    }

    @PluginMethod
    public void lay(PluginCall call) {
        JSObject ra = new JSObject();
        ra.put("tra", NhacViec.tra(getContext()));
        call.resolve(ra);
    }

    @PluginMethod
    public void dat(PluginCall call) {
        NhacViec.dat(getContext(), call.getObject("goi", new JSObject()), call.getData().optLong("daGop"));
        call.resolve();
    }
}
