package com.example.Ai_ChatBot.controller;

import com.example.Ai_ChatBot.dto.UrlIngestionRequest;
import com.example.Ai_ChatBot.service.IngestionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/rag")
public class IngestionController {

    private final IngestionService ingestionService;

    public IngestionController(IngestionService ingestionService) {
        this.ingestionService = ingestionService;
    }

    @PostMapping("/ingest/url")
    public ResponseEntity<Map<String, String>> ingestUrl(@RequestBody UrlIngestionRequest request) {
        if (request.url() == null || request.url().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "URL must not be empty"));
        }

        try {
            ingestionService.ingestUrl(request.url());
            return ResponseEntity.ok(
                    Map.of("status", "success", "message", "URL ingested successfully: " + request.url()));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(Map.of("error", "Failed to ingest URL: " + e.getMessage()));
        }
    }
}
