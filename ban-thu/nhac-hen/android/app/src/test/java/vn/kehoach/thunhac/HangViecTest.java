package vn.kehoach.thunhac;

import static org.junit.Assert.assertEquals;
import static org.junit.Assert.assertFalse;
import static org.junit.Assert.assertNull;
import static org.junit.Assert.assertTrue;

import java.util.List;
import java.util.stream.Collectors;
import org.json.JSONArray;
import org.json.JSONObject;
import org.junit.Test;

public class HangViecTest {

    private static final long P = HangViec.PHUT;
    private static final long NAY = 1_000 * P;

    private static JSONObject n(String muc, long phut) {
        return HangViec.gop(new JSONObject(), "muc", muc, "ten", muc, "la", "task", "luc", NAY + phut * P, "than", "", "gio", "14:00", "buoc", "", "hoan", 0);
    }

    private static JSONObject goi(JSONObject... nhac) {
        return HangViec.gop(new JSONObject(), "nhac", new JSONArray(List.of(nhac)));
    }

    private static JSONObject bam(String viec, JSONObject n, long phut) {
        JSONObject t = HangViec.gop(new JSONObject(), "muc", n.optString("muc"), "viec", viec, "luc", NAY);
        return viec.equals("xong") ? t : HangViec.gop(t, "n", HangViec.tiep(n, viec.equals("batdau"), NAY + phut * P));
    }

    private static String ten(List<JSONObject> ds) {
        return ds.stream().map((o) -> o.optString("muc")).collect(Collectors.joining(","));
    }

    @Test
    public void chiLayNhacTuLanXemTruocToiGio() {
        HangViec h = new HangViec(goi(n("a", -3), n("b", 0), n("c", 1)), new JSONArray());
        assertEquals("b", ten(h.den(NAY - P, NAY).rieng));
        assertEquals("a,b", ten(h.den(NAY - 5 * P, NAY).rieng));
        assertEquals("", ten(h.den(NAY, NAY).rieng));
        assertEquals(List.of(NAY + P), h.ke(NAY, 20));
    }

    @Test
    public void mayTatLauThiGomNhacLo() {
        HangViec.Den d = new HangViec(goi(n("a", -90), n("a", -60), n("b", -30), n("c", 0)), new JSONArray()).den(0, NAY);
        assertEquals("a,b", ten(d.lo));
        assertEquals("c", ten(d.rieng));
        d = new HangViec(goi(n("a", -90), n("a", -60)), new JSONArray()).den(0, NAY);
        assertEquals("a", ten(d.rieng));
        assertEquals(NAY - 60 * P, d.rieng.get(0).optLong("luc"));
        assertTrue(d.lo.isEmpty());
    }

    @Test
    public void xongThiHetNhacCuaMuc() {
        JSONObject a = n("a", 5);
        HangViec h = new HangViec(goi(a, n("b", 6)), new JSONArray().put(bam("hoan", a, 15)).put(bam("xong", a, 0)));
        assertEquals(List.of(NAY + 6 * P), h.ke(NAY, 20));
    }

    @Test
    public void hoanThiNhacLaiVaLan2HoiKet() {
        JSONObject a = n("a", 0), mot = HangViec.tiep(a, false, NAY + 15 * P), hai = HangViec.tiep(mot, false, NAY + 30 * P);
        assertFalse(HangViec.ket(mot));
        assertTrue(HangViec.ket(hai));
        assertFalse(HangViec.ket(HangViec.gop(hai, "la", "event")));
        HangViec h = new HangViec(goi(a), new JSONArray().put(bam("hoan", a, 15)).put(bam("hoan", mot, 30)));
        assertEquals(List.of(NAY + 30 * P), h.ke(NAY, 20)); // lần hoãn sau thay lần trước
        assertEquals("14:00", h.den(NAY + P, NAY + 30 * P).rieng.get(0).optString("than"));
    }

    @Test
    public void viecKhoCoNutBatDauMotLan() {
        JSONObject a = HangViec.gop(n("a", 0), "buoc", "mở file");
        assertTrue(HangViec.coBatDau(a));
        JSONObject lam = HangViec.tiep(a, true, NAY + 10 * P);
        assertFalse(HangViec.coBatDau(lam));
        assertEquals("Hết 10 phút", lam.optString("than"));
        assertTrue(HangViec.coBatDau(HangViec.tiep(lam, false, NAY + 25 * P)));
    }

    @Test
    public void nhacToiBoViecDaXongVaKhongNhacMuon() throws Exception {
        JSONArray dong = new JSONArray("[{\"muc\":\"a\",\"mai\":true,\"chu\":\"08:00 A\"},{\"muc\":\"b\",\"mai\":false,\"chu\":\"Chưa xong: B\"}]");
        JSONObject g = new JSONObject().put("toi", new JSONArray().put(new JSONObject().put("luc", NAY).put("dong", dong)));
        assertEquals("Mai có gì: 1", HangViec.tenToi(new HangViec(g, new JSONArray()).den(NAY - P, NAY + 170 * P).toi));
        assertNull(new HangViec(g, new JSONArray()).den(NAY - P, NAY + 190 * P).toi);
        JSONArray xongA = new JSONArray().put(bam("xong", n("a", 0), 0));
        assertEquals("Còn dở: 1", HangViec.tenToi(new HangViec(g, xongA).den(NAY - P, NAY).toi));
        assertNull(new HangViec(g, xongA.put(bam("xong", n("b", 0), 0))).den(NAY - P, NAY).toi);
    }
}
