package com.pushbox.dominio;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/** Ejecuta comandos y administra el historial, el contador y la victoria. */
public final class Partida {
    private final Estado inicial;
    private final Deque<Estado> historial = new ArrayDeque<>();
    private Estado actual;

    public Partida(Tablero inicial) {
        this.inicial = new Estado(inicial);
        this.actual = this.inicial;
    }

    /** Devuelve si el carácter es un comando del juego, incluso si no cambia el estado. */
    public boolean aplicar(char comando) {
        switch (comando) {
            case 'U' -> mover(-1, 0);
            case 'D' -> mover(1, 0);
            case 'L' -> mover(0, -1);
            case 'R' -> mover(0, 1);
            case 'Z' -> deshacer();
            case 'X' -> reiniciar();
            default -> { return false; }
        }
        return true;
    }

    public List<String> renderizar() {
        return tablero().renderizar();
    }

    public Tablero tablero() {
        return actual.tablero();
    }

    public int movimientos() {
        return historial.size();
    }

    public boolean resuelta() {
        return actual.resuelta();
    }

    /** Guarda la pila en el mismo orden en el que se deshacen las jugadas. */
    public EstadoGuardado guardar() {
        return new EstadoGuardado(tablero().distribucion(),
                historial.stream().map(estado -> estado.tablero().distribucion()).toList());
    }

    public static Partida restaurar(Tablero inicial, EstadoGuardado guardado) {
        var origen = guardado.historial().isEmpty() ? guardado.actual() : guardado.historial().getLast();
        if (!inicial.distribucion().equals(origen)) {
            throw new IllegalArgumentException("El historial guardado no empieza en el tablero inicial.");
        }
        Partida partida = new Partida(inicial);
        partida.actual = new Estado(inicial.conDistribucion(guardado.actual()));
        for (var anterior : guardado.historial()) {
            partida.historial.addLast(new Estado(inicial.conDistribucion(anterior)));
        }
        return partida;
    }

    private void mover(int deltaFila, int deltaColumna) {
        if (resuelta()) {
            return;
        }
        Optional<Tablero> siguiente = actual.tablero().mover(deltaFila, deltaColumna);
        siguiente.ifPresent(tablero -> {
            historial.push(actual);
            actual = new Estado(tablero);
        });
    }

    private void deshacer() {
        // Guarda todas las jugadas válidas desde el último X, sin entradas para bloqueos.
        // Z restaura el estado anterior y quita un movimiento al retirar una entrada.
        if (!historial.isEmpty()) {
            actual = historial.pop();
        }
    }

    private void reiniciar() {
        historial.clear();
        actual = inicial;
    }

    public record EstadoGuardado(Tablero.Distribucion actual, List<Tablero.Distribucion> historial) {
        public EstadoGuardado {
            Objects.requireNonNull(actual);
            historial = List.copyOf(historial);
        }
    }

    private record Estado(Tablero tablero, boolean resuelta) {
        Estado(Tablero tablero) {
            this(tablero, tablero.todasLasCajasEnMetas());
        }
    }
}
