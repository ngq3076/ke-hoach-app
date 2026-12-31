package vn.kehoach.thunhac;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(DoNhacPlugin.class);
        registerPlugin(TuVungPlugin.class);
        registerPlugin(NhacViecPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
