package vn.kehoach.thunhac;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import java.time.LocalDate;
import java.time.ZoneId;
import java.util.stream.Collectors;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

public class HangTuTest {

    private static final ZoneId VN = ZoneId.of("Asia/Ho_Chi_Minh");
    private static final LocalDate NAY = LocalDate.of(2026, 12, 31);

    private static long luc(LocalDate ngay, int gio) {
        return ngay.atTime(gio, 0).atZone(VN).toInstant().toEpochMilli();
    }

    /** m1..m4 là từ mới của hai ngày, o1 và o2 tới hẹn ôn. */
    private static JSONObject goi() throws Exception {
        JSONObject tu = new JSONObject();
        for (String k : new String[] {"en:m1", "en:m2", "en:m3", "en:m4"}) tu.put(k, new JSONObject().put("w", k));
        tu.put("en:o1", new JSONObject().put("w", "o1").put("bac", 1).put("den", "2026-12-31").put("ngay", "2026-12-30"));
        tu.put("en:o2", new JSONObject().put("w", "o2").put("bac", 2).put("den", "2026-12-20").put("ngay", "2026-12-17"));
        JSONObject moi = new JSONObject().put("2026-12-31", new JSONArray("[\"en:m1\",\"en:m2\"]")).put("2027-01-01", new JSONArray("[\"en:m3\",\"en:m4\"]"));
        return new JSONObject().put("nghi", new JSONArray("[1,3,7]")).put("tu", tu).put("moi", moi);
    }

    private static JSONArray tra(Object... bo) throws Exception {
        JSONArray ra = new JSONArray();
        for (int i = 0; i < bo.length; i += 3) ra.put(new JSONObject().put("k", bo[i]).put("luc", bo[i + 1]).put("nho", bo[i + 2]));
        return ra;
    }

    private static String hang(JSONArray tra, LocalDate ngay) throws Exception {
        return new HangTu(goi(), tra, VN).hang(ngay).stream().map(t -> t.k.substring(3) + (t.on ? "*" : "")).collect(Collectors.joining(" "));
    }

    @Test
    public void onXenMoiVaTreLauNhatDungTruoc() throws Exception {
        assertEquals("o2* m1 o1* m2", hang(tra(), NAY));
    }

    @Test
    public void traLoiXongThiSangTuKe() throws Exception {
        assertEquals("o1* m1 m2", hang(tra("en:o2", luc(NAY, 9), true), NAY));
        assertEquals("", hang(tra("en:o2", luc(NAY, 9), true, "en:o1", luc(NAY, 9), false, "en:m1", luc(NAY, 9), true, "en:m2", luc(NAY, 9), false), NAY));
    }

    @Test
    public void khongMoAppVanOnDungHen() throws Exception {
        JSONArray t = tra("en:o1", luc(NAY, 9), true, "en:o2", luc(NAY, 9), true, "en:m1", luc(NAY, 9), true, "en:m2", luc(NAY, 9), false);
        assertEquals("m1* m3 m2* m4", hang(t, NAY.plusDays(1))); // nhớ lần đầu và quên đều ôn lại ngày mai
        assertFalse(hang(t, NAY.plusDays(2)).contains("o1")); // bậc 2: ba ngày sau
        assertTrue(hang(t, NAY.plusDays(3)).contains("o1*"));
    }

    @Test
    public void trongNgayChiTinhLanDau() throws Exception {
        assertTrue(hang(tra("en:m1", luc(NAY, 9), false, "en:m1", luc(NAY, 10), true), NAY.plusDays(1)).contains("m1*"));
    }

    @Test
    public void quaKeHoachThiDuaLaiTuLo() throws Exception {
        LocalDate sau = NAY.plusDays(5);
        assertTrue(new HangTu(goi(), tra(), VN).quaKeHoach(sau));
        assertEquals("o2* m1 o1* m2", hang(tra(), sau));
        assertFalse(hang(tra("en:m1", luc(sau, 8), true), sau).contains("m3")); // vẫn hai từ một ngày
    }

    @Test
    public void nhacTuChuaHienTruoc() throws Exception {
        HangTu h = new HangTu(goi(), tra(), VN);
        JSONArray gui = tra("en:o2", luc(NAY, 8), true, "en:m1", luc(NAY.minusDays(1), 8), true);
        assertEquals("en:m1", HangTu.chonNhac(h.hang(NAY), gui, NAY, VN).k);
        for (String k : new String[] {"en:m1", "en:o1", "en:m2"}) gui.put(new JSONObject().put("k", k).put("luc", luc(NAY, 12)));
        assertEquals("en:o2", HangTu.chonNhac(h.hang(NAY), gui, NAY, VN).k);
        assertNull(HangTu.chonNhac(java.util.Collections.emptyList(), gui, NAY, VN));
    }

    @Test
    public void gioKe() throws Exception {
        JSONArray gio = new JSONArray("[\"08:00\",\"20:30\"]");
        assertEquals(luc(NAY, 8), HangTu.gioKe(gio, luc(NAY, 7), VN));
        assertEquals(luc(NAY, 20) + 30 * 60_000, HangTu.gioKe(gio, luc(NAY, 8), VN));
        assertEquals(luc(NAY.plusDays(1), 8), HangTu.gioKe(gio, luc(NAY, 21), VN));
        assertEquals(0, HangTu.gioKe(new JSONArray(), luc(NAY, 7), VN));
    }

    @Test
    public void goiTrongThiKhongSap() throws Exception {
        HangTu h = new HangTu(new JSONObject(), new JSONArray(), VN);
        assertTrue(h.hang(NAY).isEmpty());
        assertFalse(h.quaKeHoach(NAY));
    }
}
