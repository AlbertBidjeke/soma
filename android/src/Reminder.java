package io.github.albertbidjeke.soma;

import android.app.*;
import android.content.*;
import java.util.Calendar;

public final class Reminder extends BroadcastReceiver {
    static final String FIRE = "io.github.albertbidjeke.soma.TRAIN";
    static final String CHANNEL = "training";
    static final String[] GOALS = {"Treino diário", "Revisar erros", "Ábaco mental"};

    static SharedPreferences store(Context context) {
        return context.getSharedPreferences("training", Context.MODE_PRIVATE);
    }

    static void schedule(Context context) {
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        Intent alarm = new Intent(context, Reminder.class).setAction(FIRE);
        PendingIntent action = PendingIntent.getBroadcast(context, 20, alarm, PendingIntent.FLAG_IMMUTABLE);
        alarms.cancel(action);
        String config = store(context).getString("alarm", "");
        if (config.isEmpty()) return;
        String[] parts = config.split(":");
        Calendar next = Calendar.getInstance();
        next.set(Calendar.HOUR_OF_DAY, Integer.parseInt(parts[0]));
        next.set(Calendar.MINUTE, Integer.parseInt(parts[1]));
        next.set(Calendar.SECOND, 0);
        next.set(Calendar.MILLISECOND, 0);
        for (int n = 0; n < 8; n++) {
            String weekday = Integer.toString(next.get(Calendar.DAY_OF_WEEK)-1);
            if (next.getTimeInMillis() > System.currentTimeMillis() && parts[2].contains(weekday)) {
                alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.getTimeInMillis(), action);
                break;
            }
            next.add(Calendar.DATE, 1);
        }
    }

    @Override public void onReceive(Context context, Intent intent) {
        schedule(context);
        String config = store(context).getString("alarm", "");
        if (!FIRE.equals(intent.getAction()) || config.isEmpty()) return;
        NotificationManager nm = context.getSystemService(NotificationManager.class);
        if (!nm.areNotificationsEnabled()) return;
        nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Treinos", NotificationManager.IMPORTANCE_DEFAULT));
        int goal = Integer.parseInt(config.split(":")[3]);
        PendingIntent open = PendingIntent.getActivity(context, 21,
            new Intent(context, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP),
            PendingIntent.FLAG_IMMUTABLE);
        Notification notice = new Notification.Builder(context, CHANNEL)
            .setSmallIcon(android.R.drawable.ic_popup_reminder)
            .setContentTitle("Soma · " + GOALS[goal])
            .setContentText("Reserve alguns minutos para praticar.")
            .setContentIntent(open).setAutoCancel(true).build();
        nm.notify(21, notice);
    }
}
