package com.pushbox.application;

public final class GameException extends RuntimeException {
    public enum Kind { INVALID_INPUT, NOT_FOUND, CONFLICT }

    private final Kind kind;

    GameException(Kind kind, String message) {
        super(message);
        this.kind = kind;
    }

    public Kind kind() {
        return kind;
    }
}
