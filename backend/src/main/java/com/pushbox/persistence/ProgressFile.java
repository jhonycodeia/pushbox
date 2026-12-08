package com.pushbox.persistence;

import com.fasterxml.jackson.annotation.JsonInclude;
import com.pushbox.dominio.Partida;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.nio.file.AtomicMoveNotSupportedException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.Map;

import static java.nio.file.StandardCopyOption.ATOMIC_MOVE;
import static java.nio.file.StandardCopyOption.REPLACE_EXISTING;

public final class ProgressFile {
    private final Path file;
    private final JsonMapper mapper;
    private SavedGames saves;

    public ProgressFile(Path directory, JsonMapper mapper) throws IOException {
        this.file = Files.createDirectories(directory).resolve("progress.json");
        this.mapper = mapper;
        this.saves = Files.exists(file)
                ? mapper.readValue(file.toFile(), SavedGames.class)
                : new SavedGames(Map.of());
    }

    public synchronized Entry get(int id, String layoutHash) {
        Entry saved = saves.levels().get(Integer.toString(id));
        return saved != null && layoutHash.equals(saved.layoutHash())
                ? saved : new Entry(layoutHash, false, null, null);
    }

    public synchronized void save(int id, Entry saved) throws IOException {
        Map<String, Entry> updated = new HashMap<>(saves.levels());
        updated.put(Integer.toString(id), saved);
        SavedGames next = new SavedGames(updated);
        Path draft = Files.createTempFile(file.getParent(), ".progress-", ".tmp");
        try {
            mapper.writerWithDefaultPrettyPrinter().writeValue(draft.toFile(), next);
            try {
                Files.move(draft, file, ATOMIC_MOVE, REPLACE_EXISTING);
            } catch (AtomicMoveNotSupportedException error) {
                Files.move(draft, file, REPLACE_EXISTING);
            }
            saves = next;
        } finally {
            Files.deleteIfExists(draft);
        }
    }

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record Entry(String layoutHash, boolean completed, Partida.EstadoGuardado estado, String commands) {
        public int moves() {
            if (estado != null) {
                return estado.historial().size();
            }
            return commands == null ? 0 : commands.length();
        }
    }

    record SavedGames(Map<String, Entry> levels) {}
}
