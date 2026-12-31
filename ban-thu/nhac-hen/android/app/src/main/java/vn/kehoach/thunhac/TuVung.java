package vn.kehoach.thunhac;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.view.View;
import android.widget.RemoteViews;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Từ vựng ngoài app: thông báo và widget. Không có gì chạy nền: Android gọi dậy lúc tới giờ nhắc,
 * lúc bấm nút và lúc qua ngày, làm xong là tắt. Lần bấm nằm ở hàng chờ `tra` cho tới khi app gộp vào nhật ký.
 */
final class TuVung {

    static final int SO_NHAC = 1_000_000_000; // chỉ một thông báo từ mỗi lúc
    static final String KENH = "tu-vung";
    static final String DUONG = "vn.kehoach.duong";
    static final String NHAC = "vn.kehoach.NHAC_TU";
    static final String QUA_NGAY = "vn.kehoach.QUA_NGAY";
    static final String TRA = "vn.kehoach.TRA_TU";
    static final String HIEN = "vn.kehoach.HIEN_NGHIA";
    private static final int XANH = 0xff1d4ed8;

    private TuVung() {}

    static SharedPreferences cat(Context c) {
        return c.getSharedPreferences("tu-vung", Context.MODE_PRIVATE);
    }

    static JSONArray mang(Context c, String khoa) {
        try {
            return new JSONArray(cat(c).getString(khoa, "[]"));
        } catch (JSONException hong) {
            return new JSONArray();
        }
    }

    private static JSONObject goi(Context c) {
        try {
            return new JSONObject(cat(c).getString("goi", "{}"));
        } catch (JSONException hong) {
            return new JSONObject();
        }
    }

    private static HangTu hangTu(Context c) {
        return new HangTu(goi(c), mang(c, "tra"), ZoneId.systemDefault());
    }

    /** App gửi gói mới; những lần bấm và lần nhắc tới `daGop` đã nằm trong nhật ký của app nên bỏ khỏi hàng chờ. */
    static synchronized void dat(Context c, String goiMoi, long daGop) {
        cat(c).edit().putString("goi", goiMoi).putString("tra", sau(mang(c, "tra"), daGop)).putString("gui", giuGui(mang(c, "gui"), daGop)).commit();
        String hien = cat(c).getString("hienK", "");
        if (!hien.isEmpty() && hangTu(c).daTra(hien, LocalDate.now())) thongBao(c).cancel(SO_NHAC);
        xep(c);
        veWidget(c);
    }

    private static String sau(JSONArray cu, long moc) {
        JSONArray ra = new JSONArray();
        for (int i = 0; i < cu.length(); i++) if (cu.optJSONObject(i).optLong("luc") > moc) ra.put(cu.optJSONObject(i));
        return ra.toString();
    }

    /** Lần nhắc của hôm nay phải giữ lại để không lặp từ, chỉ đánh dấu là app đã đếm. */
    private static String giuGui(JSONArray cu, long moc) {
        JSONArray ra = new JSONArray();
        long dauNgay = LocalDate.now().atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();
        for (int i = 0; i < cu.length(); i++) {
            long luc = cu.optJSONObject(i).optLong("luc");
            if (luc > moc || luc >= dauNgay) ra.put(cu.optJSONObject(i));
        }
        return ra.toString();
    }

    /** Hẹn Android gọi dậy ở giờ nhắc kế và lúc qua ngày. Lần nào chạy cũng hẹn lại nên hẹn không bị đứt. */
    static synchronized void xep(Context c) {
        AlarmManager bao = c.getSystemService(AlarmManager.class);
        PendingIntent nhac = goiDay(c, NHAC, 1, null, false);
        long luc = HangTu.gioKe(goi(c).optJSONArray("gio"), System.currentTimeMillis(), ZoneId.systemDefault());
        cat(c).edit().putLong("hen", luc).apply();
        if (luc == 0) bao.cancel(nhac);
        else if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || bao.canScheduleExactAlarms()) bao.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, luc, nhac);
        else bao.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, luc, nhac);
        long nuaDem = LocalDate.now().plusDays(1).atStartOfDay(ZoneId.systemDefault()).toInstant().toEpochMilli();
        bao.set(AlarmManager.RTC, nuaDem + 1000, goiDay(c, QUA_NGAY, 2, null, false)); // không đánh thức máy
    }

    /** Giờ nhắc rơi lúc máy tắt, trong hôm nay: mở máy lên thì nhắc bù. */
    static synchronized void moMay(Context c) {
        long hen = cat(c).getLong("hen", 0), nay = System.currentTimeMillis();
        if (hen > 0 && hen <= nay && Instant.ofEpochMilli(hen).atZone(ZoneId.systemDefault()).toLocalDate().equals(LocalDate.now())) nhac(c);
        xep(c);
        veWidget(c);
    }

    static synchronized void nhac(Context c) {
        LocalDate homNay = LocalDate.now();
        ZoneId vung = ZoneId.systemDefault();
        HangTu h = hangTu(c);
        JSONArray gui = mang(c, "gui");
        HangTu.The chon = HangTu.chonNhac(h.hang(homNay), gui, homNay, vung);
        if (chon == null) {
            if (h.quaKeHoach(homNay)) hienNhac(c, moApp(c, 10, null), "Mở app để nhận từ mới", "", null);
            return;
        }
        JSONObject t = h.tu(chon.k);
        boolean che = chon.on || goi(c).optBoolean("anNghia");
        hienNhac(c, moApp(c, 10, t.optString("duong")), ten(t), che ? t.optString("cau") : t.optString("nghia") + "\n" + t.optString("cau"), chon.k);
        try {
            gui.put(new JSONObject().put("k", chon.k).put("luc", System.currentTimeMillis()));
        } catch (JSONException khongXayRa) {
            throw new IllegalStateException(khongXayRa);
        }
        cat(c).edit().putString("gui", gui.toString()).commit();
    }

    private static String ten(JSONObject t) {
        return t.optString("am").isEmpty() ? t.optString("w") : t.optString("w") + "  /" + t.optString("am") + "/";
    }

    private static NotificationManager thongBao(Context c) {
        return c.getSystemService(NotificationManager.class);
    }

    private static Notification.Builder khung(Context c, PendingIntent cham, String ten, String than) {
        return new Notification.Builder(c, KENH).setSmallIcon(R.drawable.ic_tu).setColor(XANH).setContentTitle(ten).setContentText(than.replace("\n", ". "))
            .setStyle(new Notification.BigTextStyle().bigText(than)).setContentIntent(cham).setAutoCancel(true).setVisibility(Notification.VISIBILITY_PUBLIC);
    }

    private static void hienNhac(Context c, PendingIntent cham, String ten, String than, String k) {
        Notification.Builder n = khung(c, cham, ten, than);
        if (k != null) {
            n.addAction(new Notification.Action.Builder(null, "Quên", goiDay(c, TRA, 11, tra(k, false, "nhac"), true)).build());
            n.addAction(new Notification.Action.Builder(null, "Nhớ", goiDay(c, TRA, 12, tra(k, true, "nhac"), true)).build());
        }
        cat(c).edit().putString("hienK", k == null ? "" : k).apply();
        thongBao(c).cancel(SO_NHAC); // bỏ cái cũ để cái mới hiện nổi
        thongBao(c).notify(SO_NHAC, n.build());
    }

    /** Bấm Nhớ, Quên ngoài app. Bấm hai lần liền thì chỉ ghi một. */
    static synchronized void traLoi(Context c, String k, boolean nho, String nguon) {
        HangTu h = hangTu(c);
        if (k == null || h.tu(k) == null) return;
        if (!h.daTra(k, LocalDate.now())) {
            JSONArray cho = mang(c, "tra");
            try {
                cho.put(new JSONObject().put("k", k).put("luc", System.currentTimeMillis()).put("nho", nho).put("nguon", nguon));
            } catch (JSONException khongXayRa) {
                throw new IllegalStateException(khongXayRa);
            }
            cat(c).edit().putString("tra", cho.toString()).remove("mo").commit();
        }
        JSONObject t = h.tu(k);
        if (k.equals(cat(c).getString("hienK", ""))) {
            // Quên ở thông báo thì cho xem nghĩa một phút rồi tự biến mất.
            if (!nho && nguon.equals("nhac")) thongBao(c).notify(SO_NHAC, khung(c, moApp(c, 10, t.optString("duong")), ten(t), t.optString("nghia") + "\n" + t.optString("cau")).setOnlyAlertOnce(true).setTimeoutAfter(60_000).build());
            else thongBao(c).cancel(SO_NHAC);
        }
        veWidget(c);
        TuVungPlugin.baoCoTra();
    }

    static synchronized void hienNghia(Context c, String k) {
        cat(c).edit().putString("mo", k).commit();
        veWidget(c);
    }

    static void veWidget(Context c) {
        AppWidgetManager w = AppWidgetManager.getInstance(c);
        ComponentName ten = new ComponentName(c, TuVungWidget.class);
        if (w == null || w.getAppWidgetIds(ten).length == 0) return;
        HangTu h = hangTu(c);
        List<HangTu.The> hang = h.hang(LocalDate.now());
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget_tu);
        boolean co = !hang.isEmpty();
        v.setViewVisibility(R.id.co, co ? View.VISIBLE : View.GONE);
        v.setViewVisibility(R.id.het, co ? View.GONE : View.VISIBLE);
        if (co) {
            String k = hang.get(0).k;
            JSONObject t = h.tu(k);
            boolean mo = k.equals(cat(c).getString("mo", ""));
            v.setTextViewText(R.id.tu, t.optString("w"));
            v.setTextViewText(R.id.am, t.optString("am").isEmpty() ? "" : "/" + t.optString("am") + "/");
            v.setTextViewText(R.id.nghia, t.optString("nghia"));
            v.setTextViewText(R.id.cau, t.optString("cau"));
            v.setViewVisibility(R.id.nghia, mo ? View.VISIBLE : View.GONE);
            v.setViewVisibility(R.id.hien, mo ? View.GONE : View.VISIBLE);
            v.setViewVisibility(R.id.tra_loi, mo ? View.VISIBLE : View.GONE);
            v.setOnClickPendingIntent(R.id.bai, moApp(c, 20, t.optString("duong")));
            v.setOnClickPendingIntent(R.id.hien, goiDay(c, HIEN, 21, new Intent().putExtra("k", k), true));
            v.setOnClickPendingIntent(R.id.quen, goiDay(c, TRA, 22, tra(k, false, "widget"), true));
            v.setOnClickPendingIntent(R.id.nho, goiDay(c, TRA, 23, tra(k, true, "widget"), true));
        } else {
            boolean canMo = h.quaKeHoach(LocalDate.now()) || !cat(c).contains("goi");
            v.setTextViewText(R.id.het, canMo ? "Mở app để nhận từ mới" : "Hết từ hôm nay");
            v.setOnClickPendingIntent(R.id.het, moApp(c, 20, null));
        }
        w.updateAppWidget(ten, v);
    }

    private static Intent tra(String k, boolean nho, String nguon) {
        return new Intent().putExtra("k", k).putExtra("nho", nho).putExtra("nguon", nguon);
    }

    private static PendingIntent goiDay(Context c, String viec, int so, Intent them, boolean ngay) {
        Intent i = new Intent(c, TuVungReceiver.class).setAction(viec);
        if (them != null) i.putExtras(them);
        if (ngay) i.addFlags(Intent.FLAG_RECEIVER_FOREGROUND); // người dùng đang chờ
        return PendingIntent.getBroadcast(c, so, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static PendingIntent moApp(Context c, int so, String duong) {
        Intent i = new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (duong != null) i.putExtra(DUONG, duong).putExtra("tu", so == 10 ? "nhac" : "widget");
        return PendingIntent.getActivity(c, so, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
