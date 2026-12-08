package com.pushbox.web;

import com.pushbox.application.GameException;
import com.pushbox.application.GameService;
import com.pushbox.application.LevelService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/levels")
public class GameController {
    private final LevelService levels;
    private final GameService game;

    GameController(LevelService levels, GameService game) {
        this.levels = levels;
        this.game = game;
    }

    @GetMapping
    List<LevelService.LevelSummary> list() throws IOException {
        return levels.list();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    GameService.LevelState create(@RequestBody NewLevel level) throws IOException {
        return game.initialState(levels.create(level.layout()));
    }

    @GetMapping("/{id}")
    GameService.LevelState get(@PathVariable int id) throws IOException {
        return game.get(id);
    }

    @PostMapping("/{id}/commands")
    GameService.LevelState command(@PathVariable int id, @RequestBody Command command) throws IOException {
        return game.command(id, command.command());
    }

    @ExceptionHandler(GameException.class)
    ProblemDetail handleGameError(GameException error) {
        HttpStatus status = switch (error.kind()) {
            case INVALID_INPUT -> HttpStatus.BAD_REQUEST;
            case NOT_FOUND -> HttpStatus.NOT_FOUND;
            case CONFLICT -> HttpStatus.CONFLICT;
        };
        return ProblemDetail.forStatusAndDetail(status, error.getMessage());
    }

    public record NewLevel(String layout) {}
    public record Command(String command) {}
}
