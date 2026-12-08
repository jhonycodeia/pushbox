package com.pushbox.application;

import com.pushbox.persistence.LevelFiles;
import com.pushbox.persistence.ProgressFile;
import com.pushbox.dominio.Tablero;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;

import static com.pushbox.application.GameException.Kind.CONFLICT;
import static com.pushbox.application.GameException.Kind.INVALID_INPUT;
import static com.pushbox.application.GameException.Kind.NOT_FOUND;

/** Gestiona los niveles TXT y el catálogo con su progreso. */
public final class LevelService {
    private static final int MAX_BOARD_SIZE = 24;

    private final LevelFiles files;
    private final ProgressFile progress;

    public LevelService(LevelFiles files, ProgressFile progress) {
        this.files = files;
        this.progress = progress;
    }

    public List<LevelSummary> list() throws IOException {
        List<LevelSummary> summaries = new ArrayList<>();
        for (int id : files.ids()) {
            Level level = load(id);
            var saved = progress.get(id, level.layoutHash());
            summaries.add(new LevelSummary(id, level.title(), level.initial().renderizar(),
                    saved.moves(), saved.completed() || level.initial().todasLasCajasEnMetas()));
        }
        return summaries;
    }

    public synchronized Level create(String layout) throws IOException {
        if (layout == null || layout.isEmpty() || layout.length() > MAX_BOARD_SIZE * (MAX_BOARD_SIZE + 2)) {
            throw invalid("Escribe un tablero de hasta 24 filas por 24 columnas.");
        }
        List<Integer> ids = files.ids();
        int id = ids.isEmpty() ? 1 : ids.getLast() + 1;
        if (id > LevelFiles.MAX_LEVEL_ID) {
            throw new GameException(CONFLICT, "Se agotaron los números de nivel.");
        }
        Level level = parse(id, layout.lines().toList());
        files.create(id, level.initial().renderizar());
        return level;
    }

    public Level load(int id) throws IOException {
        return parse(id, files.read(id).orElseThrow(() -> new GameException(NOT_FOUND, "Ese nivel no existe.")));
    }

    private static Level parse(int id, List<String> rows) {
        if (rows.isEmpty() || rows.size() > MAX_BOARD_SIZE || rows.stream().anyMatch(row -> row.length() > MAX_BOARD_SIZE)) {
            throw invalid("El tablero admite hasta 24 filas y 24 columnas.");
        }
        Tablero board;
        try {
            board = Tablero.desdeLineas(rows);
        } catch (IllegalArgumentException error) {
            throw invalid(error.getMessage());
        }
        long goals = rows.stream().flatMapToInt(String::chars).filter(symbol -> ".+*".indexOf(symbol) >= 0).count();
        if (board.cantidadDeCajas() == 0 || goals < board.cantidadDeCajas()) {
            throw invalid("Incluye al menos una caja y una meta por cada caja.");
        }
        return new Level(id, title(id), board, fingerprint(rows));
    }

    private static String fingerprint(List<String> rows) {
        try {
            byte[] bytes = String.join("\n", rows).getBytes(StandardCharsets.UTF_8);
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException error) {
            throw new IllegalStateException(error);
        }
    }

    private static String title(int id) {
        return switch (id) {
            case 1 -> "Primer turno";
            case 2 -> "Doble carga";
            case 3 -> "Cruce de pasillos";
            case 4 -> "Almacén central";
            case 5 -> "Pasillo de retorno";
            case 6 -> "Tres andenes";
            case 7 -> "La herradura";
            case 8 -> "Pasaje estrecho";
            case 9 -> "Cruce de carga";
            case 10 -> "Almacén en U";
            case 11 -> "Aduana nocturna";
            case 12 -> "Muelles gemelos";
            case 13 -> "El cuello de botella";
            case 14 -> "Última expedición";
            default -> "Nivel " + id;
        };
    }

    private static GameException invalid(String message) {
        return new GameException(INVALID_INPUT, message);
    }

    public record Level(int id, String title, Tablero initial, String layoutHash) {}
    public record LevelSummary(int id, String title, List<String> board, int moves, boolean completed) {}
}
