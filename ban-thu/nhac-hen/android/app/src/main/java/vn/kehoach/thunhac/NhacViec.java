package vn.kehoach.thunhac;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.service.notification.StatusBarNotification;
import java.time.Instant;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Nhắc lịch, việc, mốc và nhắc tối. Không chạy nền: Android gọi dậy lúc tới giờ, lúc bấm nút và lúc mở máy.
 * `moc` là lần xem gần nhất, nên nhắc rơi lúc máy tắt sẽ được nhắc bù. Lần bấm nằm ở `tra` cho tới khi app gộp.
 */
final class NhacViec {

    static final int SO = 2; // mỗi mục một thông báo, phân biệt bằng tag
    static final String KENH = "quan-trong";
    static final String GIO = "vn.kehoach.NHAC_VIEC";
    static final String BAM = "vn.kehoach.BAM_VIEC";
    private static final String TAG_LO = "~lo";
    private static final String TAG_TOI = "~toi";
    private static final int SO_BAO = 20;
    private static final int XANH = 0xff1d4ed8;

    private NhacViec() {}

    static SharedPreferences cat(Context c) {
        return c.getSharedPreferences("nhac-viec", Context.MODE_PRIVATE);
    }

    static JSONArray tra(Context c) {
        try {
            return new JSONArray(cat(c).getString("tra", "[]"));
        } catch (JSONException hong) {
            return new JSONArray();
        }
    }

    private static HangViec hang(Context c) {
        JSONObject goi;
        try {
            goi = new JSONObject(cat(c).getString("goi", "{}"));
        } catch (JSONException hong) {
            goi = new JSONObject();
        }
        return new HangViec(goi, tra(c));
    }

    /** Hiện mọi nhắc đã tới giờ từ lần xem trước, rồi hẹn lại. Chạy bao nhiêu lần cũng không nhắc trùng. */
    static synchronized void xem(Context c) {
        long nay = System.currentTimeMillis(), moc = Math.min(cat(c).getLong("moc", nay), nay);
        HangViec.Den den = hang(c).den(moc, nay);
        cat(c).edit().putLong("moc", nay).commit();
        for (JSONObject n : den.rieng) hien(c, n, nay);
        if (!den.lo.isEmpty()) dua(c, TAG_LO, khung(c, "Lỡ " + den.lo.size() + " nhắc", HangViec.gomDong(den.lo, "ten"), moApp(c, TAG_LO, "#/")));
        if (den.toi != null) dua(c, TAG_TOI, khung(c, HangViec.tenToi(den.toi), HangViec.gomDong(HangViec.ds(den.toi.optJSONArray("dong")), "chu"), moApp(c, TAG_TOI, "#/toi")));
        xep(c);
    }

    /** App gửi gói mới; những lần bấm tới `daGop` đã vào dữ liệu của app. */
    static synchronized void dat(Context c, JSONObject goi, long daGop) {
        xem(c); // nhắc vừa tới giờ mà báo thức chưa kịp chạy thì hiện trước khi thay gói
        JSONArray con = new JSONArray();
        for (JSONObject t : HangViec.ds(tra(c))) if (t.optLong("luc") > daGop) con.put(t);
        cat(c).edit().putString("goi", goi.toString()).putString("tra", con.toString()).commit();
        xep(c);
        // Mục đã xong hoặc đã xóa trong app thì gỡ thông báo đang treo.
        Set<String> conLam = new HashSet<>();
        JSONArray ids = goi.optJSONArray("con");
        for (int i = 0; ids != null && i < ids.length(); i++) conLam.add(ids.optString(i));
        for (StatusBarNotification s : thongBao(c).getActiveNotifications())
            if (s.getId() == SO && s.getTag() != null && !s.getTag().startsWith("~") && !conLam.contains(s.getTag())) thongBao(c).cancel(s.getTag(), SO);
    }

    private static void xep(Context c) {
        AlarmManager bao = c.getSystemService(AlarmManager.class);
        List<Long> ke = hang(c).ke(cat(c).getLong("moc", 0), SO_BAO);
        for (int i = 0; i < SO_BAO; i++) {
            PendingIntent goi = PendingIntent.getBroadcast(c, 1000 + i, new Intent(c, NhacViecReceiver.class).setAction(GIO), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            if (i >= ke.size()) bao.cancel(goi);
            else if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S || bao.canScheduleExactAlarms()) bao.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ke.get(i), goi);
            else bao.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, ke.get(i), goi);
        }
    }

    /** Bấm Xong, Hoãn, Bắt đầu trên thông báo. Không mở app. */
    static synchronized void bam(Context c, String chuoi, String viec) {
        JSONObject n;
        try {
            n = new JSONObject(chuoi);
        } catch (JSONException | NullPointerException hong) {
            return;
        }
        String muc = n.optString("muc");
        boolean xong = viec.equals("xong"), batDau = viec.equals("batdau");
        long nay = System.currentTimeMillis();
        JSONObject tiep = xong ? null : HangViec.tiep(n, batDau, nay + (batDau ? HangViec.BAT_DAU : HangViec.HOAN));
        if (!xong || !n.optString("la").equals("event")) {
            long luc = Math.max(nay, cat(c).getLong("cuoi", 0) + 1); // luôn tăng, để app biết lần nào đã gộp
            JSONObject t = HangViec.gop(new JSONObject(), "muc", muc, "viec", viec, "luc", luc);
            if (tiep != null) HangViec.gop(t, "den", tiep.optLong("luc"), "n", tiep);
            cat(c).edit().putString("tra", tra(c).put(t).toString()).putLong("cuoi", luc).commit();
        }
        if (batDau) dua(c, muc, nut(c, khung(c, n.optString("buoc"), n.optString("ten"), moApp(c, muc, "#/muc/" + muc)), n, "Xong", "xong")
            .setOnlyAlertOnce(true).setOngoing(true).setAutoCancel(false).setShowWhen(true).setWhen(tiep.optLong("luc")).setUsesChronometer(true).setChronometerCountDown(true).setTimeoutAfter(HangViec.BAT_DAU));
        else if (tiep != null && HangViec.ket(tiep)) dua(c, muc, khung(c, "Kẹt gì ở " + n.optString("ten") + "?", "Nhắc lại lúc " + gio(tiep.optLong("luc")), moApp(c, muc, "#/muc/" + muc + "/ket")).setOnlyAlertOnce(true));
        else thongBao(c).cancel(muc, SO);
        xep(c);
        NhacViecPlugin.baoCoTra();
    }

    private static void hien(Context c, JSONObject n, long nay) {
        String muc = n.optString("muc"), than = HangViec.lo(n, nay) ? "Lỡ lúc " + gio(n.optLong("luc")) : n.optString("than");
        boolean batDau = HangViec.coBatDau(n);
        if (batDau) than += (than.isEmpty() ? "" : "\n") + "10 phút đầu: " + n.optString("buoc");
        Notification.Builder b = khung(c, n.optString("ten"), than, moApp(c, muc, "#/muc/" + muc));
        if (batDau) nut(c, b, n, "Bắt đầu", "batdau");
        else nut(c, b, n, "Xong", "xong");
        thongBao(c).cancel(muc, SO); // bỏ cái cũ để cái mới hiện nổi
        dua(c, muc, nut(c, b, n, "Hoãn 15 phút", "hoan"));
    }

    private static String gio(long luc) {
        return DateTimeFormatter.ofPattern("HH:mm").format(Instant.ofEpochMilli(luc).atZone(ZoneId.systemDefault()));
    }

    private static NotificationManager thongBao(Context c) {
        return c.getSystemService(NotificationManager.class);
    }

    private static void dua(Context c, String tag, Notification.Builder b) {
        thongBao(c).notify(tag, SO, b.build());
    }

    private static Notification.Builder khung(Context c, String ten, String than, PendingIntent cham) {
        return new Notification.Builder(c, KENH).setSmallIcon(R.drawable.ic_nhac).setColor(XANH).setContentTitle(ten).setContentText(than.replace("\n", ". "))
            .setStyle(new Notification.BigTextStyle().bigText(than)).setContentIntent(cham).setAutoCancel(true).setCategory(Notification.CATEGORY_REMINDER);
    }

    private static Notification.Builder nut(Context c, Notification.Builder b, JSONObject n, String chu, String viec) {
        Intent i = new Intent(c, NhacViecReceiver.class).setAction(BAM).putExtra("n", n.toString()).putExtra("viec", viec).addFlags(Intent.FLAG_RECEIVER_FOREGROUND);
        PendingIntent goi = PendingIntent.getBroadcast(c, (n.optString("muc") + viec).hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        return b.addAction(new Notification.Action.Builder(null, chu, goi).build());
    }

    private static PendingIntent moApp(Context c, String tag, String duong) {
        Intent i = new Intent(c, MainActivity.class).setAction(Intent.ACTION_MAIN).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP).putExtra(TuVung.DUONG, duong).putExtra("tu", "viec");
        return PendingIntent.getActivity(c, tag.hashCode(), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
