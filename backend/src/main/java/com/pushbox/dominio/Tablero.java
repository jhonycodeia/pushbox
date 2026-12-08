package com.pushbox.dominio;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/** Tablero de solo lectura. Las jugadas crean otro estado y comparten el terreno fijo. */
public final class Tablero {
    private final char[][] terreno;
    private final Posicion jugador;
    private final Set<Posicion> cajas;

    private Tablero(char[][] terreno, Posicion jugador, Set<Posicion> cajas) {
        this.terreno = terreno;
        this.jugador = jugador;
        this.cajas = cajas;
    }

    public static Tablero desdeLineas(List<String> lineas) {
        char[][] terreno = new char[lineas.size()][];
        Set<Posicion> cajas = new HashSet<>();
        Posicion jugador = null;

        for (int fila = 0; fila < lineas.size(); fila++) {
            String linea = lineas.get(fila);
            terreno[fila] = new char[linea.length()];
            for (int columna = 0; columna < linea.length(); columna++) {
                char simbolo = linea.charAt(columna);
                terreno[fila][columna] = switch (simbolo) {
                    case '#' -> '#';
                    case '.', '+', '*' -> '.';
                    case ' ', '@', '$' -> ' ';
                    default -> throw new IllegalArgumentException(
                            "Símbolo de tablero inválido en fila " + (fila + 1) + ", columna " + (columna + 1) + ".");
                };

                if (simbolo == '@' || simbolo == '+') {
                    if (jugador != null) {
                        throw new IllegalArgumentException("El nivel debe tener un solo jugador.");
                    }
                    jugador = new Posicion(fila, columna);
                } else if (simbolo == '$' || simbolo == '*') {
                    cajas.add(new Posicion(fila, columna));
                }
            }
        }

        if (jugador == null) {
            throw new IllegalArgumentException("El nivel debe tener un jugador (@ o +).");
        }
        return new Tablero(terreno, jugador, Set.copyOf(cajas));
    }

    /** Devuelve vacío si el paso o el empuje está bloqueado. */
    public Optional<Tablero> mover(int deltaFila, int deltaColumna) {
        Posicion destino = jugador.desplazar(deltaFila, deltaColumna);
        if (!esTransitable(destino)) {
            return Optional.empty();
        }
        if (!cajas.contains(destino)) {
            return Optional.of(new Tablero(terreno, destino, cajas));
        }

        Posicion destinoCaja = destino.desplazar(deltaFila, deltaColumna);
        if (!esTransitable(destinoCaja) || cajas.contains(destinoCaja)) {
            return Optional.empty();
        }

        Set<Posicion> nuevasCajas = new HashSet<>(cajas);
        nuevasCajas.remove(destino);
        nuevasCajas.add(destinoCaja);
        return Optional.of(new Tablero(terreno, destino, Set.copyOf(nuevasCajas)));
    }

    public boolean todasLasCajasEnMetas() {
        return cajas.stream().allMatch(this::esMeta);
    }

    public int cantidadDeCajas() {
        return cajas.size();
    }

    public long cantidadDeCajasEnMetas() {
        return cajas.stream().filter(this::esMeta).count();
    }

    Distribucion distribucion() {
        return new Distribucion(jugador, cajas);
    }

    /** Restaura los ocupantes de un estado guardado sobre la matriz original del nivel. */
    Tablero conDistribucion(Distribucion guardada) {
        if (!esTransitable(guardada.jugador()) || guardada.cajas().contains(guardada.jugador())
                || guardada.cajas().size() != cajas.size()
                || guardada.cajas().stream().anyMatch(caja -> !esTransitable(caja))) {
            throw new IllegalArgumentException("Las posiciones guardadas no corresponden al tablero.");
        }
        return new Tablero(terreno, guardada.jugador(), guardada.cajas());
    }

    public List<String> renderizar() {
        // Copia local para superponer ocupantes sin alterar las metas del terreno.
        char[][] vista = new char[terreno.length][];
        for (int fila = 0; fila < terreno.length; fila++) {
            vista[fila] = terreno[fila].clone();
        }
        for (Posicion caja : cajas) {
            vista[caja.fila()][caja.columna()] = esMeta(caja) ? '*' : '$';
        }
        vista[jugador.fila()][jugador.columna()] = esMeta(jugador) ? '+' : '@';

        List<String> lineas = new ArrayList<>(vista.length);
        for (char[] fila : vista) {
            lineas.add(new String(fila));
        }
        return List.copyOf(lineas);
    }

    private boolean esTransitable(Posicion posicion) {
        int fila = posicion.fila();
        int columna = posicion.columna();
        return fila >= 0 && fila < terreno.length
                && columna >= 0 && columna < terreno[fila].length
                && terreno[fila][columna] != '#';
    }

    private boolean esMeta(Posicion posicion) {
        return terreno[posicion.fila()][posicion.columna()] == '.';
    }

    public record Distribucion(Posicion jugador, Set<Posicion> cajas) {
        public Distribucion {
            Objects.requireNonNull(jugador);
            cajas = Set.copyOf(cajas);
        }
    }

    public record Posicion(int fila, int columna) {
        Posicion desplazar(int deltaFila, int deltaColumna) {
            return new Posicion(fila + deltaFila, columna + deltaColumna);
        }
    }
}
