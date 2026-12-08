package com.pushbox.persistence;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;
import java.util.Optional;
import java.util.regex.Pattern;

public final class LevelFiles {
    public static final int MAX_LEVEL_ID = 999_999_999;
    private static final Pattern FILENAME = Pattern.compile("level([1-9][0-9]{0,8})\\.txt");
    private final Path directory;

    public LevelFiles(Path directory) throws IOException {
        this.directory = Files.createDirectories(directory);
    }

    public List<Integer> ids() throws IOException {
        try (var files = Files.list(directory)) {
            return files.filter(Files::isRegularFile)
                    .map(file -> FILENAME.matcher(file.getFileName().toString()))
                    .filter(matcher -> matcher.matches())
                    .map(matcher -> Integer.parseInt(matcher.group(1)))
                    .sorted()
                    .toList();
        }
    }

    public Optional<List<String>> read(int id) throws IOException {
        Path file = file(id);
        return id >= 1 && id <= MAX_LEVEL_ID && Files.isRegularFile(file)
                ? Optional.of(Files.readAllLines(file))
                : Optional.empty();
    }

    public void create(int id, List<String> rows) throws IOException {
        Path draft = Files.createTempFile(directory, ".level-", ".tmp");
        try {
            Files.writeString(draft, String.join("\n", rows) + "\n");
            Files.move(draft, file(id));
        } finally {
            Files.deleteIfExists(draft);
        }
    }

    private Path file(int id) {
        return directory.resolve("level" + id + ".txt");
    }
}
