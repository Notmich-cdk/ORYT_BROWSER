package com.ejemplo.minavegador;

import android.graphics.*;
import android.graphics.drawable.Drawable;

/** Pestaña estilo Chrome: esquinas redondas arriba y base que se abre hacia la barra. */
final class FormaPestana extends Drawable {
    private final Paint p = new Paint(Paint.ANTI_ALIAS_FLAG);
    private final float r;
    private final Paint linea = new Paint(Paint.ANTI_ALIAS_FLAG);
    void borde(int color, float ancho) {
        linea.setStyle(Paint.Style.STROKE);
        linea.setStrokeWidth(ancho);
        linea.setColor(color);
    }
    FormaPestana(int color, float radio) { p.setColor(color); r = radio; }
    @Override public void draw(Canvas c) {
        float a = getBounds().width(), h = getBounds().height();
        Path f = new Path();
        f.moveTo(0, h);
        f.quadTo(r, h, r, h - r);
        f.lineTo(r, r);
        f.quadTo(r, 0, 2 * r, 0);
        f.lineTo(a - 2 * r, 0);
        f.quadTo(a - r, 0, a - r, r);
        f.lineTo(a - r, h - r);
        f.quadTo(a - r, h, a, h);
        c.drawPath(f, p); // el relleno se cierra solo por la base
        if (linea.getStrokeWidth() > 0) c.drawPath(f, linea); // el borde deja la base abierta
    }
    @Override public void setAlpha(int alfa) { p.setAlpha(alfa); }
    @Override public void setColorFilter(ColorFilter filtro) { p.setColorFilter(filtro); }
    @Override public int getOpacity() { return PixelFormat.TRANSLUCENT; }
}
