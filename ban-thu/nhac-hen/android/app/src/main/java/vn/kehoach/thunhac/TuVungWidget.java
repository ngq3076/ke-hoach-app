package vn.kehoach.thunhac;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;

public class TuVungWidget extends AppWidgetProvider {

    @Override
    public void onUpdate(Context c, AppWidgetManager quanLy, int[] cac) {
        TuVung.veWidget(c);
    }
}
