package vn.kehoach.thunhac;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Nhắc nào tới giờ, tính từ gói app gửi và những lần bấm chưa gộp. Chỉ tính, không chạm Android, nên thử được bằng JUnit.
 * Một nhắc: {luc, muc, la, ten, than, gio, buoc, hoan}. Một lần bấm: {muc, viec, luc, den, n}, n là nhắc kế.
 */
final class HangViec {

    static final long PHUT = 60_000;
    static final long HOAN = 15 * PHUT;
    static final long BAT_DAU = 10 * PHUT;
    private static final long TRE = 5 * PHUT; // quá chừng này là lỡ, không phải nổ chậm
    private static final long TOI_DA_TRE_TOI = 180 * PHUT;

    /** Việc cần làm lúc này. rieng: hiện từng cái; lo: từ 2 nhắc bị lỡ trở lên, gom một thông báo; toi: nhắc tối. */
    static final class Den {
        final List<JSONObject> rieng = new ArrayList<>();
        final List<JSONObject> lo = new ArrayList<>();
        JSONObject toi;
    }

    private final List<JSONObject> nhac = new ArrayList<>();
    private final List<JSONObject> toi = new ArrayList<>();

    HangViec(JSONObject goi, JSONArray tra) {
        Map<String, JSONObject> hoan = new HashMap<>();
        Set<String> xong = new HashSet<>();
        for (JSONObject t : ds(tra)) {
            if (t.optString("viec").equals("xong")) xong.add(t.optString("muc"));
            else hoan.put(t.optString("muc"), t.optJSONObject("n"));
        }
        for (JSONObject n : ds(goi.optJSONArray("nhac"))) if (!xong.contains(n.optString("muc"))) nhac.add(n);
        for (Map.Entry<String, JSONObject> h : hoan.entrySet()) if (h.getValue() != null && !xong.contains(h.getKey())) nhac.add(h.getValue());
        nhac.sort((a, b) -> Long.compare(a.optLong("luc"), b.optLong("luc")));
        for (JSONObject t : ds(goi.optJSONArray("toi"))) {
            JSONArray con = new JSONArray();
            for (JSONObject d : ds(t.optJSONArray("dong"))) if (!xong.contains(d.optString("muc"))) con.put(d);
            if (con.length() > 0) toi.add(gop(new JSONObject(), "luc", t.optLong("luc"), "dong", con));
        }
    }

    static List<JSONObject> ds(JSONArray m) {
        List<JSONObject> ra = new ArrayList<>();
        for (int i = 0; m != null && i < m.length(); i++) if (m.optJSONObject(i) != null) ra.add(m.optJSONObject(i));
        return ra;
    }

    static JSONObject gop(JSONObject o, Object... bo) {
        try {
            for (int i = 0; i < bo.length; i += 2) o.put((String) bo[i], bo[i + 1]);
            return o;
        } catch (JSONException khongXayRa) {
            throw new IllegalStateException(khongXayRa);
        }
    }

    /** Những nhắc rơi vào khoảng từ lần xem trước tới giờ. Một mục có nhiều nhắc cùng tới thì chỉ lấy cái sau cùng. */
    Den den(long moc, long nay) {
        Map<String, JSONObject> moi = new LinkedHashMap<>();
        for (JSONObject n : nhac) if (trong(n, moc, nay)) moi.put(n.optString("muc"), n);
        Den ra = new Den();
        for (JSONObject n : moi.values()) (nay - n.optLong("luc") > TRE ? ra.lo : ra.rieng).add(n);
        if (ra.lo.size() == 1) ra.rieng.add(ra.lo.remove(0));
        for (JSONObject t : toi) if (trong(t, moc, nay) && nay - t.optLong("luc") <= TOI_DA_TRE_TOI) ra.toi = t;
        return ra;
    }

    private static boolean trong(JSONObject o, long moc, long nay) {
        return o.optLong("luc") > moc && o.optLong("luc") <= nay;
    }

    static boolean lo(JSONObject n, long nay) {
        return nay - n.optLong("luc") > TRE;
    }

    /** Các giờ sắp tới cần Android gọi dậy, sớm nhất trước. */
    List<Long> ke(long moc, int toiDa) {
        List<Long> ra = new ArrayList<>();
        for (List<JSONObject> l : Arrays.asList(nhac, toi)) for (JSONObject o : l) if (o.optLong("luc") > moc && !ra.contains(o.optLong("luc"))) ra.add(o.optLong("luc"));
        ra.sort(null);
        return ra.subList(0, Math.min(toiDa, ra.size()));
    }

    /** Nhắc kế sau khi bấm Hoãn hoặc Bắt đầu. hoan = -1 nghĩa là đang làm 10 phút đầu. */
    static JSONObject tiep(JSONObject n, boolean batDau, long luc) {
        JSONObject ra = new JSONObject();
        for (String k : new String[] {"muc", "la", "ten", "gio", "buoc"}) gop(ra, k, n.optString(k));
        return gop(ra, "luc", luc, "than", batDau ? "Hết 10 phút" : n.optString("gio"), "hoan", batDau ? -1 : n.optInt("hoan") + 1);
    }

    /** Hoãn tới lần thứ hai thì hỏi kẹt gì. Lịch hẹn thì không hỏi. */
    static boolean ket(JSONObject n) {
        return n.optInt("hoan") >= 2 && !n.optString("la").equals("event");
    }

    static boolean coBatDau(JSONObject n) {
        return !n.optString("buoc").isEmpty() && n.optInt("hoan") >= 0;
    }

    static String tenToi(JSONObject t) {
        int mai = 0;
        List<JSONObject> dong = ds(t.optJSONArray("dong"));
        for (JSONObject d : dong) if (d.optBoolean("mai")) mai++;
        return mai > 0 ? "Mai có gì: " + mai : "Còn dở: " + dong.size();
    }

    /** Tối đa 6 dòng, còn nữa thì ghi số. */
    static String gomDong(List<JSONObject> ds, String khoa) {
        StringBuilder ra = new StringBuilder();
        for (int i = 0; i < ds.size() && i < 6; i++) ra.append(i > 0 ? "\n" : "").append(ds.get(i).optString(khoa));
        return ds.size() > 6 ? ra + "\nvà " + (ds.size() - 6) + " mục nữa" : ra.toString();
    }
}
