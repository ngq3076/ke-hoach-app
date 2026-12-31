package vn.kehoach.thunhac;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Tới giờ, bấm nút, mở máy, đổi giờ hay vừa cập nhật app. Không mở app. */
public class NhacViecReceiver extends BroadcastReceiver {

    @Override
    public void onReceive(Context c, Intent i) {
        if (NhacViec.BAM.equals(i.getAction())) NhacViec.bam(c, i.getStringExtra("n"), String.valueOf(i.getStringExtra("viec")));
        else NhacViec.xem(c);
    }
}
