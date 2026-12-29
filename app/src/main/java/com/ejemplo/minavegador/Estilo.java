package com.ejemplo.minavegador;

import android.app.*;
import android.graphics.Color;
import android.graphics.drawable.*;
import android.view.*;
import android.widget.*;

/** Piezas visuales de ORYT: negro, violeta y lavanda. */
final class Estilo {
    static final int FONDO = 0xFF0E0E13, PANEL = 0xFF19181F, CAMPO = 0xFF24222D,
            VIOLETA = 0xFF7C4DFF, LAVANDA = 0xFFC9B8FF, GRIS = 0xFF9A97A8;

    static int dp(Activity a, int n) { return Math.round(n * a.getResources().getDisplayMetrics().density); }

    static GradientDrawable forma(Activity a, int color, int radio) {
        GradientDrawable g = new GradientDrawable();
        g.setColor(color);
        g.setCornerRadius(dp(a, radio));
        return g;
    }

    static TextView texto(Activity a, String s, int talla, int color) {
        TextView t = new TextView(a);
        t.setText(s);
        t.setTextSize(talla);
        t.setTextColor(color);
        return t;
    }

    static TextView boton(Activity a, String s, int fondo, int color) {
        TextView t = texto(a, s, 14, color);
        t.setGravity(Gravity.CENTER);
        t.setPadding(dp(a, 16), dp(a, 11), dp(a, 16), dp(a, 11));
        t.setBackground(forma(a, fondo, 22));
        return t;
    }

    static EditText campo(Activity a, String pista) {
        EditText c = new EditText(a);
        c.setHint(pista);
        c.setTextSize(15);
        c.setTextColor(Color.WHITE);
        c.setHintTextColor(GRIS);
        c.setPadding(dp(a, 16), dp(a, 12), dp(a, 16), dp(a, 12));
        c.setBackground(forma(a, CAMPO, 22));
        return c;
    }

    static LinearLayout.LayoutParams margen(Activity a, int ancho, int alto, float peso, int m) {
        LinearLayout.LayoutParams l = new LinearLayout.LayoutParams(ancho, alto, peso);
        l.setMargins(dp(a, m), dp(a, m), dp(a, m), dp(a, m));
        return l;
    }

    /** Panel inferior con título; se llena el contenido devuelto por quien lo llama. */
    static LinearLayout hoja(Activity a, Dialog d, String titulo) {
        LinearLayout todo = new LinearLayout(a);
        todo.setOrientation(LinearLayout.VERTICAL);
        todo.setBackground(forma(a, PANEL, 28));
        todo.setPadding(dp(a, 14), dp(a, 18), dp(a, 14), dp(a, 14));
        TextView t = texto(a, titulo, 18, LAVANDA);
        t.setPadding(dp(a, 8), 0, 0, dp(a, 10));
        todo.addView(t);
        d.requestWindowFeature(Window.FEATURE_NO_TITLE);
        ScrollView rollo = new ScrollView(a);
        rollo.addView(todo);
        d.setContentView(rollo);
        Window w = d.getWindow();
        w.setBackgroundDrawable(new ColorDrawable(Color.TRANSPARENT));
        w.setGravity(Gravity.BOTTOM);
        w.setLayout(-1, -2);
        w.setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        return todo;
    }
}
