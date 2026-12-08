package com.pushbox.application;

import com.pushbox.application.LevelService.Level;
import com.pushbox.persistence.ProgressFile;
import com.pushbox.persistence.ProgressFile.Entry;
import com.pushbox.dominio.Partida;
import com.pushbox.dominio.Tablero;

import java.io.IOException;
import java.util.List;
import java.util.Locale;

import static com.pushbox.application.GameException.Kind.INVALID_INPUT;

/** Conecta el motor de partidas con el guardado y prepara el estado para la API. */
public final class GameService {
    private final LevelService levels;
    private final ProgressFile progress;

    public GameService(LevelService levels, ProgressFile progress) {
        this.levels = levels;
        this.progress = progress;
    }

    public LevelState initialState(Level level) {
        return state(level, new Partida(level.initial()), false, false);
    }

    public synchronized LevelState get(int id) throws IOException {
        Level level = levels.load(id);
        Entry saved = progress.get(id, level.layoutHash());
        return state(level, restore(level, saved), saved.completed(), false);
    }

    public synchronized LevelState command(int id, String rawCommand) throws IOException {
        String normalized = rawCommand == null ? "" : rawCommand.toUpperCase();
        if (normalized.length() != 1 || "UDLRZX".indexOf(normalized.charAt(0)) < 0) {
            throw new GameException(INVALID_INPUT, "Usa U, D, L, R, Z o X.");
        }
        Level level = levels.load(id);
        Entry saved = progress.get(id, level.layoutHash());
        Partida game = restore(level, saved);
        int before = game.movimientos();

        game.aplicar(normalized.charAt(0));
        boolean changed = before != game.movimientos();
        boolean completed = saved.completed() || game.resuelta();
        if (changed || completed != saved.completed() || saved.commands() != null) {
            progress.save(id, new Entry(level.layoutHash(), completed, game.guardar(), null));
        }
        return state(level, game, completed, changed);
    }

    private static Partida restore(Level level, Entry saved) throws IOException {
        try {
            if (saved.estado() != null) {
                return Partida.restaurar(level.initial(), saved.estado());
            }
            Partida game = new Partida(level.initial());
            // El formato anterior solo guardaba los comandos. Se convierte al guardar de nuevo.
            if (saved.commands() != null) {
                for (char command : saved.commands().toCharArray()) {
                    game.aplicar(command);
                }
                if (game.movimientos() != saved.moves()) {
                    throw new IllegalArgumentException("El historial anterior tiene comandos inválidos.");
                }
            }
            return game;
        } catch (IllegalArgumentException error) {
            throw new IOException("El historial guardado es inválido para el nivel " + level.id() + ".", error);
        }
    }

    private static LevelState state(Level level, Partida game, boolean completed, boolean changed) {
        Tablero board = game.tablero();
        return new LevelState(level.id(), level.title(), board.renderizar(), game.movimientos(),
                board.cantidadDeCajas(), board.cantidadDeCajasEnMetas(), game.resuelta(), completed || game.resuelta(), changed);
    }

    public record LevelState(int id, String title, List<String> board, int moves, long boxes, long boxesOnGoals,
                             boolean solved, boolean completed, boolean changed) {}
}
