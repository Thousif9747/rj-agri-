/*
 * Copyright 2020 Google Inc.
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *      http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
package com.rjagrimart.app;

import android.app.Activity;
import android.content.Intent;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;

public class Application extends android.app.Application {

    // Delay after the app settles in the foreground before asking Play for an update.
    private static final long UPDATE_CHECK_DELAY_MS = 3000;

    private final Handler updateHandler = new Handler(Looper.getMainLooper());
    private Runnable pendingUpdateCheck;
    private Activity pendingHost;
    private boolean updateCheckStarted = false;

    @Override
    public void onCreate() {
        super.onCreate();

        registerActivityLifecycleCallbacks(new ActivityLifecycleCallbacks() {
            @Override
            public void onActivityResumed(final Activity activity) {
                if (updateCheckStarted || activity instanceof UpdateCheckActivity) return;

                String name = activity.getClass().getName();
                if (name.contains("ManageDataLauncherActivity")) return;

                // (Re)schedule so the check runs once the launcher hands over to the TWA.
                if (pendingUpdateCheck != null) updateHandler.removeCallbacks(pendingUpdateCheck);
                pendingHost = activity;
                pendingUpdateCheck = new Runnable() {
                    @Override
                    public void run() {
                        if (updateCheckStarted || activity.isFinishing()) return;
                        updateCheckStarted = true;
                        try {
                            activity.startActivity(new Intent(activity, UpdateCheckActivity.class));
                        } catch (Exception ignored) {
                            // Never let the update prompt break the app.
                        }
                    }
                };
                updateHandler.postDelayed(pendingUpdateCheck, UPDATE_CHECK_DELAY_MS);
            }

            @Override
            public void onActivityCreated(Activity activity, Bundle savedInstanceState) { }

            @Override
            public void onActivityStarted(Activity activity) { }

            @Override
            public void onActivityPaused(Activity activity) { }

            @Override
            public void onActivityStopped(Activity activity) { }

            @Override
            public void onActivitySaveInstanceState(Activity activity, Bundle outState) { }

            @Override
            public void onActivityDestroyed(Activity activity) {
                if (activity == pendingHost && pendingUpdateCheck != null) {
                    updateHandler.removeCallbacks(pendingUpdateCheck);
                    pendingUpdateCheck = null;
                    pendingHost = null;
                }
            }
        });
    }
}
