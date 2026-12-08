package com.pushbox.application;

import com.pushbox.persistence.LevelFiles;
import com.pushbox.persistence.ProgressFile;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class GameServiceTest {
    private static final String TUTORIAL = "#######\n#@ $ .#\n#######";

    @TempDir
    Path directory;

    @Test
    void savesProgressPerLevelAndRestoresUndoAcrossRestarts() throws IOException {
        Services services = services();
        GameService game = services.game();
        services.levels().create(TUTORIAL);
        services.levels().create(TUTORIAL);

        assertFalse(game.command(1, "L").changed());
        assertEquals(1, game.command(1, "R").moves());
        assertEquals(2, game.command(1, "R").moves());
        assertEquals(0, game.get(2).moves());
        var saved = JsonMapper.builder().build().readTree(directory.resolve("data/progress.json").toFile())
                .path("levels").path("1");
        assertEquals(2, saved.path("estado").path("historial").size());
        assertTrue(saved.path("estado").path("actual").has("jugador"));
        assertFalse(saved.has("commands"));

        GameService restarted = services().game();
        assertEquals("#  @$.#", restarted.get(1).board().get(1));
        assertEquals("# @$ .#", restarted.command(1, "Z").board().get(1));
        assertEquals(1, services().game().get(1).moves());
        assertEquals("#@ $ .#", services().game().command(1, "Z").board().get(1));
        assertEquals(0, services().game().get(1).moves());
    }

    @Test
    void restoresGamesFromThePreviousJsonFormatAndSavesTheDomainHistory() throws IOException {
        Services services = services();
        services.levels().create(TUTORIAL);
        services.game().command(1, "R");
        Path file = directory.resolve("data/progress.json");
        JsonMapper mapper = JsonMapper.builder().build();
        String hash = mapper.readTree(file.toFile()).path("levels").path("1").path("layoutHash").asString();
        Files.writeString(file, """
                {"levels":{"1":{"layoutHash":"%s","commands":"RR","completed":true}}}
                """.formatted(hash));

        GameService restarted = services().game();
        assertEquals("#  @$.#", restarted.get(1).board().get(1));
        assertEquals(1, restarted.command(1, "Z").moves());
        assertTrue(services().game().get(1).completed());
        var saved = mapper.readTree(file.toFile()).path("levels").path("1");
        assertTrue(saved.has("estado"));
        assertFalse(saved.has("commands"));
    }

    @Test
    void resetRestoresAnInitiallySolvedBoard() throws IOException {
        Services services = services();
        GameService game = services.game();
        services.levels().create("#####\n#@* #\n#####");
        assertTrue(game.command(1, "X").solved());
        assertFalse(game.command(1, "R").changed());
    }

    @Test
    void completionSurvivesUndoAndReset() throws IOException {
        Services services = services();
        GameService game = services.game();
        services.levels().create(TUTORIAL);
        for (int step = 0; step < 3; step++) {
            game.command(1, "R");
        }
        assertTrue(game.get(1).solved());
        assertTrue(services.levels().list().getFirst().completed());
        assertFalse(game.command(1, "L").changed());
        assertFalse(game.command(1, "Z").solved());

        GameService.LevelState reset = services().game().command(1, "X");
        assertEquals(0, reset.moves());
        assertTrue(reset.completed());
        assertEquals(List.of("#######", "#@ $ .#", "#######"), reset.board());
        assertTrue(services().game().get(1).completed());
    }

    @Test
    void preservesRaggedRowsAndSpacesAndAllocatesTheNextId() throws IOException {
        Services services = services();
        Files.writeString(directory.resolve("levels/level4.txt"), TUTORIAL);
        String layout = "#####\r\n#+*$ .  #\r\n######\r\n";
        assertEquals(5, services.levels().create(layout).id());
        assertEquals(List.of("#####", "#+*$ .  #", "######"), services.game().get(5).board());
        assertEquals("#####\n#+*$ .  #\n######\n", Files.readString(directory.resolve("levels/level5.txt")));
        assertEquals(List.of(4, 5), services.levels().list().stream().map(LevelService.LevelSummary::id).toList());
    }

    @Test
    void catchesInvalidLevelsAndCommandsBeforeWriting() throws IOException {
        Services services = services();
        GameService game = services.game();
        LevelService levels = services.levels();
        assertThrows(GameException.class, () -> levels.create("#@b$ .#"));
        assertThrows(GameException.class, () -> levels.create("#@@$ .#"));
        assertThrows(GameException.class, () -> levels.create("#@$$ .#"));
        assertThrows(GameException.class, () -> levels.create("#@  .#"));
        assertTrue(levels.list().isEmpty());
        levels.create(TUTORIAL);
        assertThrows(GameException.class, () -> game.command(1, "RR"));
        assertThrows(GameException.class, () -> game.command(1, "?"));
        assertThrows(GameException.class, () -> game.get(999));
        assertEquals(0, game.get(1).moves());
    }

    @Test
    void levelEditsDiscardOnlySavesForThePreviousLayout() throws IOException {
        Services services = services();
        GameService game = services.game();
        services.levels().create(TUTORIAL);
        game.command(1, "R");
        Files.writeString(directory.resolve("levels/level1.txt"), "#######\n# @$ .#\n#######\n");
        assertEquals(0, game.get(1).moves());
        assertEquals("# @$ .#", game.get(1).board().get(1));
    }

    private Services services() throws IOException {
        ProgressFile progress = new ProgressFile(directory.resolve("data"), JsonMapper.builder().build());
        LevelService levels = new LevelService(new LevelFiles(directory.resolve("levels")), progress);
        return new Services(levels, new GameService(levels, progress));
    }

    private record Services(LevelService levels, GameService game) {}
}
