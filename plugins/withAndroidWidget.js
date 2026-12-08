const {
  withAndroidManifest,
  withAppBuildGradle,
  withDangerousMod,
  withMainApplication,
  withProjectBuildGradle,
} = require('expo/config-plugins');
const fs = require('fs');
const path = require('path');

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

const WIDGET_BG_XML = `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android" android:shape="rectangle">
    <gradient
        android:startColor="#064733"
        android:centerColor="#0D6E4F"
        android:endColor="#148A64"
        android:angle="135" />
    <corners android:radius="20dp" />
</shape>
`;

const WIDGET_LAYOUT_XML = `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_root"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_bg"
    android:orientation="vertical"
    android:padding="14dp">

    <TextView
        android:id="@+id/widget_header"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="PG APP • DAILY MOTIVATION"
        android:textColor="#FDE68A"
        android:textSize="10sp"
        android:textStyle="bold"
        android:letterSpacing="0.08" />

    <TextView
        android:id="@+id/widget_quote_text"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="6dp"
        android:ellipsize="end"
        android:maxLines="3"
        android:text="“Every great career starts from a focused desk, a quiet night, and the courage to begin.”"
        android:textColor="#FFFFFF"
        android:textSize="13sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_quote_author"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="4dp"
        android:text="— PGI Daily Spark"
        android:textColor="#D1FAE5"
        android:textSize="11sp" />

    <View
        android:layout_width="match_parent"
        android:layout_height="1dp"
        android:layout_marginTop="8dp"
        android:layout_marginBottom="8dp"
        android:background="#40FFFFFF" />

    <TextView
        android:id="@+id/widget_latest_label"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:text="LATEST PG LISTED"
        android:textColor="#A7F3D0"
        android:textSize="9.5sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_latest_pg_title"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:layout_marginTop="2dp"
        android:ellipsize="end"
        android:maxLines="1"
        android:text="Sri Sai Residency PG"
        android:textColor="#FFFFFF"
        android:textSize="12.5sp"
        android:textStyle="bold" />

    <TextView
        android:id="@+id/widget_latest_pg_meta"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:ellipsize="end"
        android:maxLines="1"
        android:text="Pallavaram • Rs. 8,000 - Rs. 10,000"
        android:textColor="#E2F7EE"
        android:textSize="11sp" />
</LinearLayout>
`;

const WIDGET_INFO_XML = `<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:minWidth="250dp"
    android:minHeight="130dp"
    android:targetCellWidth="4"
    android:targetCellHeight="2"
    android:updatePeriodMillis="86400000"
    android:initialLayout="@layout/widget_pg_quote"
    android:resizeMode="horizontal|vertical"
    android:widgetCategory="home_screen"
    android:description="@string/pgi_widget_description" />
`;

const WIDGET_STRINGS_XML = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="pgi_widget_description">Shows the daily motivational quote and the latest PG hostel listed on PG App.</string>
</resources>
`;

function createWidgetProviderKt(packageName) {
  return `package ${packageName}.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import ${packageName}.MainActivity
import ${packageName}.R

class QuotePgWidgetProvider : AppWidgetProvider() {

    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    companion object {
        const val PREFS_NAME = "PGI_WIDGET_PREFS"
        const val KEY_QUOTE_TEXT = "quote_text"
        const val KEY_QUOTE_AUTHOR = "quote_author"
        const val KEY_LATEST_PG_TITLE = "latest_pg_title"
        const val KEY_LATEST_PG_META = "latest_pg_meta"

        fun refreshAllWidgets(context: Context) {
            val manager = AppWidgetManager.getInstance(context)
            val component = ComponentName(context, QuotePgWidgetProvider::class.java)
            val ids = manager.getAppWidgetIds(component)
            for (id in ids) {
                updateAppWidget(context, manager, id)
            }
        }

        private fun updateAppWidget(
            context: Context,
            appWidgetManager: AppWidgetManager,
            appWidgetId: Int
        ) {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val quoteText = prefs.getString(
                KEY_QUOTE_TEXT,
                "Every great career starts from a focused desk, a quiet night, and the courage to begin."
            )
            val quoteAuthor = prefs.getString(KEY_QUOTE_AUTHOR, "PGI Daily Spark")
            val latestPgTitle = prefs.getString(KEY_LATEST_PG_TITLE, "Sri Sai Residency PG")
            val latestPgMeta = prefs.getString(
                KEY_LATEST_PG_META,
                "Pallavaram • Rs. 8,000 - Rs. 10,000"
            )

            val views = RemoteViews(context.packageName, R.layout.widget_pg_quote)
            views.setTextViewText(R.id.widget_quote_text, "“$quoteText”")
            views.setTextViewText(R.id.widget_quote_author, "— $quoteAuthor")
            views.setTextViewText(R.id.widget_latest_pg_title, latestPgTitle)
            views.setTextViewText(R.id.widget_latest_pg_meta, latestPgMeta)

            val launchIntent = Intent(context, MainActivity::class.java).apply {
                flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
            }
            val pendingIntent = PendingIntent.getActivity(
                context,
                0,
                launchIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_root, pendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
`;
}

function createWidgetBridgeModuleKt(packageName) {
  return `package ${packageName}.widget

import android.content.Context
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class WidgetBridgeModule(private val reactContext: ReactApplicationContext) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String = "WidgetBridgeModule"

    @ReactMethod
    fun updateWidgetData(
        quoteText: String,
        quoteAuthor: String,
        latestPgTitle: String,
        latestPgMeta: String
    ) {
        val prefs = reactContext.getSharedPreferences(
            QuotePgWidgetProvider.PREFS_NAME,
            Context.MODE_PRIVATE
        )
        prefs.edit()
            .putString(QuotePgWidgetProvider.KEY_QUOTE_TEXT, quoteText)
            .putString(QuotePgWidgetProvider.KEY_QUOTE_AUTHOR, quoteAuthor)
            .putString(QuotePgWidgetProvider.KEY_LATEST_PG_TITLE, latestPgTitle)
            .putString(QuotePgWidgetProvider.KEY_LATEST_PG_META, latestPgMeta)
            .apply()

        QuotePgWidgetProvider.refreshAllWidgets(reactContext)
    }
}
`;
}

function createWidgetBridgePackageKt(packageName) {
  return `package ${packageName}.widget

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class WidgetBridgePackage : ReactPackage {
    override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> {
        return listOf(WidgetBridgeModule(reactContext))
    }

    override fun createViewManagers(
        reactContext: ReactApplicationContext
    ): List<ViewManager<*, *>> {
        return emptyList()
    }
}
`;
}

module.exports = function withAndroidWidget(config) {
  const packageName = config.android?.package || 'com.pgi.pgapp';

  config = withAndroidManifest(config, (cfg) => {
    const app = cfg.modResults.manifest.application?.[0];
    if (app) {
      app.receiver = app.receiver || [];
      const alreadyExists = app.receiver.some(
        (r) => r.$?.['android:name'] === '.widget.QuotePgWidgetProvider'
      );
      if (!alreadyExists) {
        app.receiver.push({
          $: {
            'android:name': '.widget.QuotePgWidgetProvider',
            'android:exported': 'true',
          },
          'intent-filter': [
            {
              action: [
                {
                  $: {
                    'android:name': 'android.appwidget.action.APPWIDGET_UPDATE',
                  },
                },
              ],
            },
          ],
          'meta-data': [
            {
              $: {
                'android:name': 'android.appwidget.provider',
                'android:resource': '@xml/widget_pg_quote_info',
              },
            },
          ],
        });
      }
    }
    return cfg;
  });

  config = withMainApplication(config, (cfg) => {
    let contents = cfg.modResults.contents;
    const importStmt = `import ${packageName}.widget.WidgetBridgePackage`;
    if (!contents.includes(importStmt)) {
      contents = contents.replace(
        'import com.facebook.react.PackageList',
        `import com.facebook.react.PackageList\n${importStmt}`
      );
    }
    if (!contents.includes('WidgetBridgePackage()')) {
      contents = contents.replace(
        'PackageList(this).packages.apply {',
        'PackageList(this).packages.apply {\n              add(WidgetBridgePackage())'
      );
    }
    cfg.modResults.contents = contents;
    return cfg;
  });

  config = withProjectBuildGradle(config, (cfg) => {
    let contents = cfg.modResults.contents;
    if (!contents.includes('CMAKE_OBJECT_PATH_MAX')) {
      contents += `\nsubprojects { sub ->\n  if (sub.name != 'app') {\n    sub.plugins.withId('com.android.library') {\n      sub.android.externalNativeBuild.cmake.buildStagingDirectory = file("C:/tmp/px/\${sub.name}")\n      sub.android.defaultConfig.externalNativeBuild.cmake.arguments "-DCMAKE_OBJECT_PATH_MAX=160"\n    }\n  }\n}\n`;
    }
    cfg.modResults.contents = contents;
    return cfg;
  });

  config = withAppBuildGradle(config, (cfg) => {
    let contents = cfg.modResults.contents;
    if (!contents.includes('CMAKE_OBJECT_PATH_MAX')) {
      contents = contents.replace(
        "namespace 'com.pgi.pgapp'",
        `namespace 'com.pgi.pgapp'\n    externalNativeBuild {\n        cmake {\n            buildStagingDirectory file("C:/tmp/pgcxx")\n        }\n    }`
      );
      contents = contents.replace(
        'versionName "1.0.0"',
        `versionName "1.0.0"\n        externalNativeBuild {\n            cmake {\n                arguments "-DCMAKE_OBJECT_PATH_MAX=200"\n            }\n        }`
      );
    }
    cfg.modResults.contents = contents;
    return cfg;
  });

  config = withDangerousMod(config, [
    'android',
    async (cfg) => {
      const resRoot = path.join(cfg.modRequest.platformProjectRoot, 'app', 'src', 'main', 'res');
      const javaPkgPath = path.join(
        cfg.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'java',
        ...packageName.split('.'),
        'widget'
      );

      ensureDir(path.join(resRoot, 'drawable'));
      ensureDir(path.join(resRoot, 'layout'));
      ensureDir(path.join(resRoot, 'xml'));
      ensureDir(path.join(resRoot, 'values'));
      ensureDir(javaPkgPath);

      fs.writeFileSync(path.join(resRoot, 'drawable', 'widget_bg.xml'), WIDGET_BG_XML);
      fs.writeFileSync(path.join(resRoot, 'layout', 'widget_pg_quote.xml'), WIDGET_LAYOUT_XML);
      fs.writeFileSync(path.join(resRoot, 'xml', 'widget_pg_quote_info.xml'), WIDGET_INFO_XML);
      fs.writeFileSync(path.join(resRoot, 'values', 'widget_strings.xml'), WIDGET_STRINGS_XML);

      fs.writeFileSync(
        path.join(javaPkgPath, 'QuotePgWidgetProvider.kt'),
        createWidgetProviderKt(packageName)
      );
      fs.writeFileSync(
        path.join(javaPkgPath, 'WidgetBridgeModule.kt'),
        createWidgetBridgeModuleKt(packageName)
      );
      fs.writeFileSync(
        path.join(javaPkgPath, 'WidgetBridgePackage.kt'),
        createWidgetBridgePackageKt(packageName)
      );

      return cfg;
    },
  ]);

  return config;
};
