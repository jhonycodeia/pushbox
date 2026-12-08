package com.pushbox;

import com.pushbox.application.GameService;
import com.pushbox.application.LevelService;
import com.pushbox.persistence.LevelFiles;
import com.pushbox.persistence.ProgressFile;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;
import java.nio.file.Path;

@SpringBootApplication
public class PushBoxApplication {
    public static void main(String[] args) {
        SpringApplication.run(PushBoxApplication.class, args);
    }

    @Bean
    public LevelService levelService(@Value("${pushbox.levels-dir}") String levels, ProgressFile progress) throws IOException {
        return new LevelService(new LevelFiles(Path.of(levels)), progress);
    }

    @Bean
    public ProgressFile progressFile(@Value("${pushbox.data-dir}") String data, JsonMapper mapper) throws IOException {
        return new ProgressFile(Path.of(data), mapper);
    }

    @Bean
    public GameService gameService(LevelService levels, ProgressFile progress) {
        return new GameService(levels, progress);
    }
}
