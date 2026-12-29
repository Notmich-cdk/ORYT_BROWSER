package com.ejemplo.minavegador;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import java.util.ArrayDeque;

/** Registro de lo que les pasa a las pestañas. Solo números y eventos: ni direcciones ni títulos. */
final class Diario {
    private static final ArrayDeque<String> lineas = new ArrayDeque<>();

    static synchronized void anotar(Context c, String evento) {
        android.util.Log.i("oryt-tabs", evento);
        if (lineas.isEmpty()) {
            String antes = c.getSharedPreferences("diario", 0).getString("t", "");
            for (String l : antes.split("\n")) if (!l.isEmpty()) lineas.add(l);
        }
        lineas.add(new java.text.SimpleDateFormat("dd HH:mm:ss", java.util.Locale.ROOT).format(new java.util.Date()) + "  " + evento);
        while (lineas.size() > 300) lineas.removeFirst();
        c.getSharedPreferences("diario", 0).edit().putString("t", String.join("\n", lineas)).apply();
    }

    static void mostrar(Activity a) {
        anotar(a, "Diagnóstico abierto");
        String texto;
        synchronized (Diario.class) { texto = String.join("\n", lineas); }
        new AlertDialog.Builder(a).setTitle("Diagnóstico de pestañas").setMessage(texto)
                .setPositiveButton("Copiar", (d, n) -> ((ClipboardManager) a.getSystemService(Context.CLIPBOARD_SERVICE))
                        .setPrimaryClip(ClipData.newPlainText("diagnostico", texto)))
                .setNegativeButton("Cerrar", null).show();
    }
}
