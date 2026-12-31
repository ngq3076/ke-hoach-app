package vn.kehoach.thunhac;

import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Từ nào tới lượt, tính lại mỗi lần cần: gói app gửi ra, cộng những lần bấm ngoài app chưa gộp.
 * Phép tính lịch ôn phải khớp `src/modules/vocab/on/lich-on.ts`. Không đụng Android để chạy thử được trên máy tính.
 */
final class HangTu {

    static final class The {
        final String k;
        final boolean on;

        The(String k, boolean on) {
            this.k = k;
            this.on = on;
        }
    }

    private static final class Bac {
        int bac;
        LocalDate den;
        LocalDate ngay;
    }

    private final JSONObject tu;
    private final JSONObject moi;
    private final Map<String, Bac> bac = new HashMap<>();
    private final List<String> thuTu = new ArrayList<>();

    HangTu(JSONObject goi, JSONArray tra, ZoneId vung) {
        tu = doc(goi, "tu");
        moi = doc(goi, "moi");
        for (java.util.Iterator<String> it = tu.keys(); it.hasNext();) {
            String k = it.next();
            JSONObject t = tu.optJSONObject(k);
            if (t == null || t.optString("den").isEmpty()) continue;
            Bac b = new Bac();
            b.bac = t.optInt("bac");
            b.den = LocalDate.parse(t.optString("den"));
            b.ngay = LocalDate.parse(t.optString("ngay"));
            bac.put(k, b);
        }
        JSONArray nghi = goi.optJSONArray("nghi");
        for (int i = 0; i < tra.length(); i++) {
            JSONObject l = tra.optJSONObject(i);
            LocalDate ngay = Instant.ofEpochMilli(l.optLong("luc")).atZone(vung).toLocalDate();
            String k = l.optString("k");
            boolean nho = l.optBoolean("nho");
            Bac cu = bac.get(k);
            if (cu != null && cu.ngay.equals(ngay)) continue; // mỗi ngày chỉ tính lần đầu
            Bac b = new Bac();
            boolean som = cu != null && nho && ngay.isBefore(cu.den);
            int dai = nghi == null ? 0 : nghi.length();
            b.bac = !nho ? 0 : som ? cu.bac : Math.min((cu == null ? 0 : cu.bac) + 1, dai);
            b.den = som ? cu.den : ngay.plusDays(b.bac > 0 ? nghi.optInt(b.bac - 1, 1) : 1);
            b.ngay = ngay;
            bac.put(k, b);
        }
        thuTu.addAll(bac.keySet());
        thuTu.sort(Comparator.comparing((String k) -> bac.get(k).den).thenComparing(k -> k));
    }

    private static JSONObject doc(JSONObject goi, String ten) {
        JSONObject co = goi.optJSONObject(ten);
        return co == null ? new JSONObject() : co;
    }

    JSONObject tu(String k) {
        return tu.optJSONObject(k);
    }

    boolean daTra(String k, LocalDate ngay) {
        Bac b = bac.get(k);
        return b != null && b.ngay.equals(ngay);
    }

    /** Hàng của một ngày: từ ôn và từ mới xen kẽ, từ ôn đi trước. */
    List<The> hang(LocalDate ngay) {
        List<String> on = new ArrayList<>();
        for (String k : thuTu) if (tu(k) != null && !bac.get(k).den.isAfter(ngay)) on.add(k);
        List<String> chua = tuMoi(ngay);
        List<The> ra = new ArrayList<>();
        for (int i = 0; i < Math.max(on.size(), chua.size()); i++) {
            if (i < on.size()) ra.add(new The(on.get(i), true));
            if (i < chua.size()) ra.add(new The(chua.get(i), false));
        }
        return ra;
    }

    /** Lâu không mở app, quá các ngày đã chọn sẵn thì đưa lại từ còn lỡ, mỗi ngày bằng số từ của ngày cuối. */
    private List<String> tuMoi(LocalDate ngay) {
        List<String> ra = new ArrayList<>();
        JSONArray nay = moi.optJSONArray(ngay.toString());
        if (nay != null) {
            them(ra, nay);
            return ra;
        }
        List<String> cacNgay = new ArrayList<>();
        moi.keys().forEachRemaining(cacNgay::add);
        cacNgay.sort(null);
        if (cacNgay.isEmpty() || !quaKeHoach(ngay)) return ra;
        for (String n : cacNgay) them(ra, moi.optJSONArray(n));
        int so = moi.optJSONArray(cacNgay.get(cacNgay.size() - 1)).length();
        int daHoc = 0; // từ mới đã trả lời trong ngày cũng tính vào số từ của ngày
        for (String n : cacNgay) {
            JSONArray a = moi.optJSONArray(n);
            for (int i = 0; i < a.length(); i++) if (daTra(a.optString(i), ngay)) daHoc++;
        }
        return new ArrayList<>(ra.subList(0, Math.min(ra.size(), Math.max(0, so - daHoc))));
    }

    private void them(List<String> ra, JSONArray tuNgay) {
        for (int i = 0; i < tuNgay.length(); i++) {
            String k = tuNgay.optString(i);
            if (tu(k) != null && !bac.containsKey(k) && !ra.contains(k)) ra.add(k);
        }
    }

    /** Đã qua ngày cuối app chọn sẵn từ: phải mở app mới có từ mới. */
    boolean quaKeHoach(LocalDate ngay) {
        String cuoi = "";
        for (java.util.Iterator<String> it = moi.keys(); it.hasNext();) {
            String n = it.next();
            if (n.compareTo(cuoi) > 0) cuoi = n;
        }
        return !cuoi.isEmpty() && ngay.toString().compareTo(cuoi) > 0;
    }

    /** Từ cho giờ nhắc này: chưa hiện hôm nay thì đi trước, hiện hết rồi thì quay lại từ hiện lâu nhất. Hết từ thì null. */
    static The chonNhac(List<The> hang, JSONArray gui, LocalDate homNay, ZoneId vung) {
        The chon = null;
        long lauNhat = Long.MAX_VALUE;
        for (The t : hang) {
            long lan = 0;
            for (int i = 0; i < gui.length(); i++) {
                JSONObject g = gui.optJSONObject(i);
                long luc = g.optLong("luc");
                if (g.optString("k").equals(t.k) && Instant.ofEpochMilli(luc).atZone(vung).toLocalDate().equals(homNay)) lan = Math.max(lan, luc);
            }
            if (lan < lauNhat) {
                lauNhat = lan;
                chon = t;
            }
        }
        return chon;
    }

    /** Giờ nhắc kế tiếp, 0 là không có giờ nào. */
    static long gioKe(JSONArray gio, long bayGio, ZoneId vung) {
        LocalDate homNay = Instant.ofEpochMilli(bayGio).atZone(vung).toLocalDate();
        long ra = 0;
        for (int i = 0; gio != null && i < gio.length(); i++) {
            LocalTime g = LocalTime.parse(gio.optString(i));
            for (int them = 0; them < 2; them++) {
                long luc = homNay.plusDays(them).atTime(g).atZone(vung).toInstant().toEpochMilli();
                if (luc > bayGio && (ra == 0 || luc < ra)) ra = luc;
            }
        }
        return ra;
    }
}
