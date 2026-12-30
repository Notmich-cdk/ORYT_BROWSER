package com.ejemplo.minavegador;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import com.google.firebase.appcheck.FirebaseAppCheck;
import com.google.firebase.appcheck.debug.DebugAppCheckProviderFactory;
import com.google.firebase.appcheck.playintegrity.PlayIntegrityAppCheckProviderFactory;
import java.io.File;

/** App Check: Play Integrity por defecto; modo de prueba solo para teléfonos propios que no la pasan. */
final class Verificacion {
    private static boolean prueba(Context c) {
        return c.getSharedPreferences("verificacion", 0).getBoolean("prueba", false);
    }

    static void instalar(Context c) {
        FirebaseAppCheck.getInstance().installAppCheckProviderFactory(prueba(c)
                ? DebugAppCheckProviderFactory.getInstance() : PlayIntegrityAppCheckProviderFactory.getInstance());
    }

    /** Se muestra cuando Firebase rechaza la verificación. */
    static void ofrecer(Activity a) {
        if (!prueba(a)) {
            new AlertDialog.Builder(a).setTitle("Modo de prueba")
                    .setMessage("Este teléfono no pasa la verificación. Puedes autorizarlo a mano en tu consola de Firebase. Solo para tus propios teléfonos.")
                    .setPositiveButton("Activar", (d, n) -> {
                        a.getSharedPreferences("verificacion", 0).edit().putBoolean("prueba", true).apply();
                        Ia.aviso(a, "Fuerza la detención de ORYT, ábrelo y entra otra vez al chat");
                    })
                    .setNegativeButton("Ahora no", null).show();
            return;
        }
        String codigo = codigo(a);
        AlertDialog.Builder b = new AlertDialog.Builder(a).setTitle("Código de este teléfono")
                .setMessage(codigo == null ? "Todavía no se ha generado. Cierra el chat y vuelve a abrirlo."
                        : codigo + "\n\nRegístralo en Firebase > App Check > tu app > Administrar tokens de depuración. "
                        + "Es secreto: no lo compartas ni mandes captura.")
                .setNeutralButton("Desactivar modo", (d, n) -> {
                    a.getSharedPreferences("verificacion", 0).edit().putBoolean("prueba", false).apply();
                    Ia.aviso(a, "Desactivado. Reinicia ORYT.");
                })
                .setNegativeButton("Cerrar", null);
        if (codigo != null) b.setPositiveButton("Copiar", (d, n) ->
                ((ClipboardManager) a.getSystemService(Context.CLIPBOARD_SERVICE))
                        .setPrimaryClip(ClipData.newPlainText("codigo", codigo)));
        b.show();
    }

    // La biblioteca guarda el código en las preferencias de la propia app
    private static String codigo(Context c) {
        String[] archivos = new File(c.getApplicationInfo().dataDir, "shared_prefs").list();
        if (archivos == null) return null;
        for (String f : archivos) {
            if (!f.startsWith("com.google.firebase.appcheck.debug")) continue;
            for (Object v : c.getSharedPreferences(f.replace(".xml", ""), 0).getAll().values())
                if (v instanceof String && ((String) v).matches("[0-9a-fA-F-]{36}")) return (String) v;
        }
        return null;
    }
}
