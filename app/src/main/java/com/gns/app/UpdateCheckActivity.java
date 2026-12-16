package com.rjagrimart.app;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;

import com.google.android.play.core.appupdate.AppUpdateInfo;
import com.google.android.play.core.appupdate.AppUpdateManager;
import com.google.android.play.core.appupdate.AppUpdateManagerFactory;
import com.google.android.play.core.install.model.AppUpdateType;
import com.google.android.play.core.install.model.UpdateAvailability;

/**
 * Asks Google Play whether a newer version of this app is published and, when one
 * is available, shows a popup letting the customer update right away.
 */
public class UpdateCheckActivity extends Activity {
    private static final int REQUEST_IMMEDIATE_UPDATE = 4412;

    private AppUpdateManager appUpdateManager;
    private boolean dialogShown = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        appUpdateManager = AppUpdateManagerFactory.create(this);
        try {
            appUpdateManager.getAppUpdateInfo()
                .addOnSuccessListener(this::onUpdateInfo)
                .addOnFailureListener(e -> finish());
        } catch (Exception e) {
            finish();
        }
    }

    private void onUpdateInfo(AppUpdateInfo info) {
        if (isFinishing() || isDestroyed()) return;

        boolean available = info.updateAvailability() == UpdateAvailability.UPDATE_AVAILABLE
                || info.updateAvailability() == UpdateAvailability.DEVELOPER_TRIGGERED_UPDATE_IN_PROGRESS;

        if (!available || !info.isUpdateTypeAllowed(AppUpdateType.IMMEDIATE)) {
            finish();
            return;
        }
        if (dialogShown) return;
        dialogShown = true;

        new AlertDialog.Builder(this)
            .setTitle("Update available")
            .setMessage("A new version of RJ Agri Mart is available on the Google Play Store.\n\nUpdate now to get the latest features, offers and fixes.")
            .setCancelable(false)
            .setPositiveButton("Update now", (dialog, which) -> startUpdate(info))
            .setNegativeButton("Later", (dialog, which) -> finish())
            .show();
    }

    private void startUpdate(AppUpdateInfo info) {
        try {
            boolean started = appUpdateManager.startUpdateFlowForResult(
                    info, AppUpdateType.IMMEDIATE, this, REQUEST_IMMEDIATE_UPDATE);
            if (!started) openPlayStore();
        } catch (Exception e) {
            openPlayStore();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        // Update was accepted, cancelled or deferred - return to the store front.
        finish();
    }

    private void openPlayStore() {
        try {
            startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + getPackageName())));
        } catch (Exception e) {
            try {
                startActivity(new Intent(Intent.ACTION_VIEW,
                        Uri.parse("https://play.google.com/store/apps/details?id=" + getPackageName())));
            } catch (Exception ignored) {
                // No browser available.
            }
        }
        finish();
    }
}
