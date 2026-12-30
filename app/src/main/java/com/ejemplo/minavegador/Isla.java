package com.ejemplo.minavegador;

import android.app.Activity;
import android.graphics.Color;
import android.view.Gravity;
import android.view.View;
import android.widget.*;
import java.util.List;

/** Isla dinámica: descargas en curso, favoritos y volver a una pestaña reciente. */
final class Isla extends LinearLayout {
    interface Puente {
        List<String[]> favoritos();          // {título, url}
        List<String> recientes();            // títulos, de la más reciente a la más antigua
        void abrirUrl(String url);
        void irAReciente(int i);
        void verDescargas();
    }

    private final Activity a;
    private final Puente puente;
    final LinearLayout capsula;
    private final LinearLayout panel;
    private final TextView estado, favoritos, pestanas;
    private final ProgressBar barra;
    private String abierto = "";
    private boolean bajando;
    private final Runnable cerrar = () -> mostrar("");

    Isla(Activity a, Puente puente) {
        super(a);
        this.a = a;
        this.puente = puente;
        setOrientation(VERTICAL);
        setGravity(Gravity.CENTER_HORIZONTAL);
        setElevation(Estilo.dp(a, 10));
        capsula = new LinearLayout(a);
        capsula.setGravity(Gravity.CENTER_VERTICAL);
        capsula.setBackground(Estilo.forma(a, 0xFF050507, 20));
        capsula.setPadding(Estilo.dp(a, 8), Estilo.dp(a, 2), Estilo.dp(a, 8), Estilo.dp(a, 2));
        estado = Estilo.texto(a, "", 13, Color.WHITE);
        estado.setPadding(Estilo.dp(a, 6), 0, Estilo.dp(a, 6), 0);
        estado.setVisibility(GONE);
        estado.setOnClickListener(v -> puente.verDescargas());
        barra = new ProgressBar(a, null, android.R.attr.progressBarStyleHorizontal);
        barra.setMax(100);
        barra.setVisibility(GONE);
        barra.getProgressDrawable().setColorFilter(Estilo.VIOLETA, android.graphics.PorterDuff.Mode.SRC_IN);
        favoritos = icono("★", "Favoritos");
        pestanas = icono("⇄", "Volver a una pestaña");
        capsula.addView(estado);
        capsula.addView(barra, new LayoutParams(Estilo.dp(a, 54), Estilo.dp(a, 4)));
        capsula.addView(favoritos);
        capsula.addView(pestanas);
        panel = new LinearLayout(a);
        panel.setOrientation(VERTICAL);
        panel.setBackground(Estilo.forma(a, 0xF2050507, 22));
        panel.setPadding(Estilo.dp(a, 12), Estilo.dp(a, 10), Estilo.dp(a, 12), Estilo.dp(a, 10));
        panel.setVisibility(GONE);
        LayoutParams lp = new LayoutParams(a.getResources().getDisplayMetrics().widthPixels - Estilo.dp(a, 32), -2);
        lp.topMargin = Estilo.dp(a, 6);
        addView(panel, lp);
        favoritos.setOnClickListener(v -> mostrar(abierto.equals("fav") ? "" : "fav"));
        pestanas.setOnClickListener(v -> mostrar(abierto.equals("tab") ? "" : "tab"));
    }

    private TextView icono(String s, String descripcion) {
        TextView t = Estilo.texto(a, s, 17, Estilo.LAVANDA);
        t.setGravity(Gravity.CENTER);
        t.setContentDescription(descripcion);
        t.setPadding(Estilo.dp(a, 12), Estilo.dp(a, 6), Estilo.dp(a, 12), Estilo.dp(a, 6));
        return t;
    }

    private void mostrar(String que) {
        removeCallbacks(cerrar);
        abierto = que;
        panel.removeAllViews();
        if (que.isEmpty()) { panel.setVisibility(GONE); return; }
        if (que.equals("fav")) {
            List<String[]> l = puente.favoritos();
            panel.addView(Estilo.texto(a, "Favoritos", 13, Estilo.GRIS));
            if (l.isEmpty()) panel.addView(Estilo.texto(a, "Aún no guardas favoritos. Toca ☆ en la barra.", 14, Color.WHITE));
            else {
                LinearLayout fila = new LinearLayout(a);
                for (String[] f : l) {
                    String t = f[0] == null || f[0].isEmpty() ? f[1] : f[0];
                    TextView c = Estilo.boton(a, t.length() > 16 ? t.substring(0, 15) + "…" : t, Estilo.CAMPO, Color.WHITE);
                    c.setSingleLine();
                    c.setOnClickListener(v -> { mostrar(""); puente.abrirUrl(f[1]); });
                    fila.addView(c, Estilo.margen(a, -2, -2, 0, 3));
                }
                HorizontalScrollView lado = new HorizontalScrollView(a);
                lado.setHorizontalScrollBarEnabled(false);
                lado.addView(fila);
                panel.addView(lado);
            }
        } else {
            List<String> l = puente.recientes();
            panel.addView(Estilo.texto(a, "Volver a", 13, Estilo.GRIS));
            if (l.isEmpty()) panel.addView(Estilo.texto(a, "No hay otras pestañas abiertas.", 14, Color.WHITE));
            for (int i = 0; i < l.size(); i++) {
                final int n = i;
                TextView t = Estilo.boton(a, "↩  " + l.get(i), Estilo.CAMPO, Color.WHITE);
                t.setSingleLine();
                t.setEllipsize(android.text.TextUtils.TruncateAt.END);
                t.setGravity(Gravity.START);
                t.setOnClickListener(v -> { mostrar(""); puente.irAReciente(n); });
                panel.addView(t, Estilo.margen(a, -1, -2, 0, 3));
            }
        }
        panel.setAlpha(0f);
        panel.setTranslationY(-Estilo.dp(a, 8));
        panel.setVisibility(VISIBLE);
        panel.animate().alpha(1f).translationY(0).setDuration(160);
        postDelayed(cerrar, 9000);
    }

    /** Se llama cada segundo mientras algo se descarga. */
    void descarga(int porcentaje, int cuantas, String nombre) {
        bajando = true;
        estado.setVisibility(VISIBLE);
        estado.setText("↓ " + (cuantas > 1 ? cuantas + " archivos · " : "") + (porcentaje >= 0 ? porcentaje + "%" : "…"));
        estado.setContentDescription("Descargando " + nombre);
        barra.setVisibility(porcentaje >= 0 ? VISIBLE : GONE);
        barra.setProgress(Math.max(0, porcentaje));
    }

    /** Termina una descarga: muestra el resultado unos segundos y vuelve a reposo. */
    void fin(boolean bien) {
        if (!bajando) return;
        bajando = false;
        barra.setVisibility(GONE);
        estado.setVisibility(VISIBLE);
        estado.setText(bien ? "✓ Descarga lista" : "⚠ Descarga fallida");
        postDelayed(() -> { if (!bajando) estado.setVisibility(GONE); }, 3000);
    }
}
