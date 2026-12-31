package vn.kehoach.thunhac;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Android gọi vào đây lúc tới giờ, lúc bấm nút, qua ngày, mở máy, đổi giờ hay vừa cập nhật app. Không mở app. */
public class TuVungReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context c, Intent i) {
        String viec = i.getAction() == null ? "" : i.getAction();
        switch (viec) {
            case TuVung.NHAC:
                TuVung.nhac(c);
                TuVung.xep(c);
                TuVung.veWidget(c);
                break;
            case TuVung.TRA:
                TuVung.traLoi(c, i.getStringExtra("k"), i.getBooleanExtra("nho", false), String.valueOf(i.getStringExtra("nguon")));
                break;
            case TuVung.HIEN:
                TuVung.hienNghia(c, i.getStringExtra("k"));
                break;
            case Intent.ACTION_BOOT_COMPLETED:
                TuVung.moMay(c);
                break;
            default:
                TuVung.xep(c);
                TuVung.veWidget(c);
        }
    }
}
