package com.ejemplo.minavegador;

import android.app.*;
import android.content.SharedPreferences;
import android.widget.*;
import androidx.credentials.*;
import androidx.credentials.exceptions.GetCredentialException;
import com.google.android.gms.tasks.Task;
import com.google.android.libraries.identity.googleid.*;
import com.google.firebase.auth.*;
import com.google.firebase.firestore.*;
import java.util.*;
import java.util.function.Consumer;
import org.json.JSONArray;

/** Cuenta ORYT opcional (Firebase Auth) y sincronización manual (Firestore). */
final class Cuenta {
    private static final String[] ENTEROS = {"motor2", "tema", "acento", "zoom"};
    private static final String[] BOOLEANOS = {"x_anuncios", "x_oscuro", "x_letra", "cookies", "terceros", "auto", "ventanas", "ahorro2", "recuperar"};

    static void abrir(MainActivity a) {
        if (!Ia.disponible(a)) { Ia.aviso(a, "Las cuentas todavía no están configuradas en esta compilación."); return; }
        FirebaseUser u = FirebaseAuth.getInstance().getCurrentUser();
        if (u == null) {
            menu(a, "Cuenta ORYT", new String[] {"Entrar con cuenta ORYT", "Crear cuenta ORYT", "Continuar con Google", "Recuperar contraseña"}, i -> {
                if (i == 2) google(a, c -> hecho(a, FirebaseAuth.getInstance().signInWithCredential(c), "Sesión iniciada"));
                else formulario(a, i);
            });
            return;
        }
        String titulo = (u.getDisplayName() == null || u.getDisplayName().isEmpty() ? "" : u.getDisplayName() + "\n")
                + u.getEmail() + (u.isEmailVerified() ? "" : " (sin verificar)");
        menu(a, titulo, new String[] {"Subir mis datos", "Bajar mis datos", "Cambiar nombre",
                "Ya verifiqué / reenviar correo", "Cerrar sesión", "Eliminar cuenta"}, i -> {
            if (i == 0) pedirHistorial(a, u);
            else if (i == 1) bajar(a, u);
            else if (i == 2) pedir(a, "Tu nombre", false, n -> hecho(a, u.updateProfile(
                    new UserProfileChangeRequest.Builder().setDisplayName(n).build()), "Nombre guardado"));
            else if (i == 3) u.reload().addOnCompleteListener(t -> {
                if (!t.isSuccessful()) error(a, t.getException());
                else if (u.isEmailVerified()) hecho(a, u.getIdToken(true), "Correo verificado");
                else hecho(a, u.sendEmailVerification(), "Te enviamos el correo de verificación");
            });
            else if (i == 4) { FirebaseAuth.getInstance().signOut(); Ia.aviso(a, "Sesión cerrada. Tus datos siguen en este teléfono."); }
            else eliminar(a, u);
        });
    }

    private static void formulario(MainActivity a, int modo) {
        FirebaseAuth auth = FirebaseAuth.getInstance();
        pedir(a, "Correo", false, correo -> {
            if (modo == 3) { hecho(a, auth.sendPasswordResetEmail(correo), "Revisa tu correo"); return; }
            pedir(a, "Contraseña", true, clave -> {
                if (modo == 0) hecho(a, auth.signInWithEmailAndPassword(correo, clave), "Sesión iniciada");
                else auth.createUserWithEmailAndPassword(correo, clave).addOnCompleteListener(t -> {
                    if (!t.isSuccessful()) error(a, t.getException());
                    else hecho(a, t.getResult().getUser().sendEmailVerification(), "Cuenta creada. Verifica tu correo.");
                });
            });
        });
    }

    private static void google(MainActivity a, Consumer<AuthCredential> listo) {
        int id = a.getResources().getIdentifier("default_web_client_id", "string", a.getPackageName());
        if (id == 0) { Ia.aviso(a, "Falta activar Google en Firebase y actualizar google-services.json"); return; }
        GetCredentialRequest pedido = new GetCredentialRequest.Builder()
                .addCredentialOption(new GetSignInWithGoogleOption.Builder(a.getString(id)).build()).build();
        CredentialManager.create(a).getCredentialAsync(a, pedido, null, a::runOnUiThread,
                new CredentialManagerCallback<GetCredentialResponse, GetCredentialException>() {
                    public void onResult(GetCredentialResponse r) {
                        Credential c = r.getCredential();
                        if (c instanceof CustomCredential && GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL.equals(c.getType()))
                            listo.accept(GoogleAuthProvider.getCredential(
                                    GoogleIdTokenCredential.createFrom(((CustomCredential) c).getData()).getIdToken(), null));
                        else Ia.aviso(a, "Credencial no reconocida");
                    }
                    public void onError(GetCredentialException e) { error(a, e); }
                });
    }

    private static DocumentReference doc(FirebaseUser u) {
        return FirebaseFirestore.getInstance().collection("usuarios").document(u.getUid());
    }

    private static void pedirHistorial(MainActivity a, FirebaseUser u) {
        if (!u.isEmailVerified()) { Ia.aviso(a, "Verifica tu correo para sincronizar"); return; }
        new AlertDialog.Builder(a).setMessage("¿Incluir el historial? Las pestañas privadas nunca se suben.")
                .setPositiveButton("Con historial", (d, n) -> subir(a, u, true))
                .setNegativeButton("Sin historial", (d, n) -> subir(a, u, false)).show();
    }

    private static void subir(MainActivity a, FirebaseUser u, boolean historial) {
        a.guardarPestanas();
        SharedPreferences p = a.getPreferences(0);
        Map<String, Object> ajustes = new HashMap<>(p.getAll());
        ajustes.keySet().retainAll(Arrays.asList(todas()));
        Map<String, Object> datos = new HashMap<>();
        datos.put("ajustes", ajustes);
        datos.put("marcadores", p.getString("marcadores", "[]"));
        datos.put("pestanas", p.getString("pestanas", "[]"));
        datos.put("historial", historial ? p.getString("historial", "[]") : "[]");
        datos.put("actualizado", FieldValue.serverTimestamp());
        int bytes = 0;
        for (Object x : datos.values()) bytes += String.valueOf(x).getBytes(java.nio.charset.StandardCharsets.UTF_8).length;
        if (bytes > 900_000) { Ia.aviso(a, "Demasiados datos para sincronizar (máximo 900 KB). Siguen guardados aquí."); return; }
        Ia.aviso(a, "Subiendo… si no hay conexión, se enviará al recuperarla.");
        hecho(a, doc(u).set(datos), "Datos subidos");
    }

    private static void bajar(MainActivity a, FirebaseUser u) {
        doc(u).get(Source.SERVER).addOnCompleteListener(t -> {
            if (!t.isSuccessful()) { error(a, t.getException()); return; }
            DocumentSnapshot s = t.getResult();
            if (!s.exists()) { Ia.aviso(a, "Todavía no has subido datos"); return; }
            SharedPreferences p = a.getPreferences(0);
            SharedPreferences.Editor e = p.edit();
            Object ajustes = s.get("ajustes");
            if (ajustes instanceof Map) {
                Map<?, ?> m = (Map<?, ?>) ajustes;
                for (String k : ENTEROS) if (m.get(k) instanceof Number) e.putInt(k, ((Number) m.get(k)).intValue());
                for (String k : BOOLEANOS) if (m.get(k) instanceof Boolean) e.putBoolean(k, (Boolean) m.get(k));
            }
            e.putString("marcadores", unir(p.getString("marcadores", "[]"), s.getString("marcadores"), 5000));
            e.putString("historial", unir(p.getString("historial", "[]"), s.getString("historial"), 500));
            e.apply();
            a.recargarAjustes();
            a.abrirRemotas(s.getString("pestanas"));
            Ia.aviso(a, "Datos combinados con los de este teléfono");
        });
    }

    /** Une dos listas [título, url, fecha] sin repetir direcciones. */
    private static String unir(String local, String remota, int maximo) {
        JSONArray salida = new JSONArray();
        Set<String> vistas = new HashSet<>();
        for (String texto : new String[] {local, remota}) {
            if (texto == null) continue;
            try {
                JSONArray l = new JSONArray(texto);
                for (int i = 0; i < l.length() && salida.length() < maximo; i++)
                    if (vistas.add(l.getJSONArray(i).getString(1))) salida.put(l.getJSONArray(i));
            } catch (Exception x) { android.util.Log.w("oryt", x); }
        }
        return salida.toString();
    }

    private static void eliminar(MainActivity a, FirebaseUser u) {
        Consumer<AuthCredential> borrar = c -> u.reauthenticate(c).addOnCompleteListener(r -> {
            if (!r.isSuccessful()) { error(a, r.getException()); return; }
            doc(u).delete().addOnCompleteListener(x -> {
                if (!x.isSuccessful()) error(a, x.getException());
                else hecho(a, u.delete(), "Cuenta y datos en la nube eliminados");
            });
        });
        new AlertDialog.Builder(a).setMessage("Se borrará tu cuenta y sus datos en la nube. No se puede deshacer.")
                .setPositiveButton("Continuar", (d, n) -> {
                    boolean conClave = false;
                    for (UserInfo i : u.getProviderData()) conClave |= "password".equals(i.getProviderId());
                    if (conClave) pedir(a, "Tu contraseña", true, k -> borrar.accept(EmailAuthProvider.getCredential(u.getEmail(), k)));
                    else google(a, borrar);
                }).setNegativeButton("Cancelar", null).show();
    }

    private static String[] todas() {
        List<String> t = new ArrayList<>(Arrays.asList(ENTEROS));
        t.addAll(Arrays.asList(BOOLEANOS));
        return t.toArray(new String[0]);
    }
    private static void menu(Activity a, String titulo, String[] opciones, Consumer<Integer> elegir) {
        Dialog d = new Dialog(a);
        LinearLayout l = Estilo.hoja(a, d, titulo);
        for (int i = 0; i < opciones.length; i++) {
            final int n = i;
            boolean peligro = opciones[i].startsWith("Eliminar");
            TextView t = Estilo.boton(a, opciones[i], Estilo.CAMPO, peligro ? 0xFFFF7B8A : 0xFFFFFFFF);
            t.setGravity(android.view.Gravity.START);
            t.setOnClickListener(v -> { d.dismiss(); elegir.accept(n); });
            l.addView(t, Estilo.margen(a, -1, -2, 0, 3));
        }
        d.show();
    }
    private static void pedir(Activity a, String que, boolean secreta, Consumer<String> listo) {
        Dialog d = new Dialog(a);
        LinearLayout l = Estilo.hoja(a, d, que);
        EditText c = Estilo.campo(a, que);
        c.setInputType(secreta ? 0x81 : que.equals("Tu nombre") ? 0x2001 : 0x21);
        l.addView(c, Estilo.margen(a, -1, -2, 0, 3));
        TextView ok = Estilo.boton(a, "Continuar", Estilo.VIOLETA, 0xFFFFFFFF);
        ok.setOnClickListener(v -> {
            String x = secreta ? c.getText().toString() : c.getText().toString().trim();
            if (x.isEmpty()) return;
            d.dismiss();
            listo.accept(x);
        });
        l.addView(ok, Estilo.margen(a, -1, -2, 0, 3));
        d.show();
    }
    private static void hecho(Activity a, Task<?> t, String bien) {
        t.addOnCompleteListener(x -> { if (x.isSuccessful()) Ia.aviso(a, bien); else error(a, x.getException()); });
    }
    private static void error(Activity a, Exception e) {
        Ia.aviso(a, "No se pudo completar: " + (e == null ? "error desconocido" : e.getLocalizedMessage()));
    }
}
