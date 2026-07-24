package com.example.Ai_ChatBot.controller;

import com.example.Ai_ChatBot.dto.ChatRequest;
import com.example.Ai_ChatBot.dto.ChatResponse;
import com.example.Ai_ChatBot.service.ChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/rag")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/chat")
    public ResponseEntity<ChatResponse> chat(@RequestBody ChatRequest request) {
        if (request.message() == null || request.message().isBlank()) {
            return ResponseEntity.badRequest()
                    .body(new ChatResponse("Message must not be empty"));
        }

        String answer = chatService.ask(request.message());
        return ResponseEntity.ok(new ChatResponse(answer));
    }
}
