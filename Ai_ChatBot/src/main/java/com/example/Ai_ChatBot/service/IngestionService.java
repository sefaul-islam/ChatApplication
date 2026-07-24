package com.example.Ai_ChatBot.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.ai.document.Document;
import org.springframework.ai.reader.jsoup.JsoupDocumentReader;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.util.List;

@Service
public class IngestionService {

    private static final Logger log = LoggerFactory.getLogger(IngestionService.class);

    private final VectorStore vectorStore;

    public IngestionService(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    public void ingestUrl(String url) {
        // Normalize URL — prepend https:// if no scheme is provided
        if (!url.matches("^https?://.*")) {
            url = "https://" + url;
        }
        log.info("Starting ingestion for URL: {}", url);

        try {
            // 1. Read web content via Jsoup using UrlResource
            UrlResource resource = new UrlResource(URI.create(url));
            JsoupDocumentReader reader = new JsoupDocumentReader(resource);
            List<Document> documents = reader.get();
            log.info("Read {} document(s) from URL", documents.size());

            // 2. Chunk text using TokenTextSplitter
            TokenTextSplitter splitter = TokenTextSplitter.builder().build();
            List<Document> chunks = splitter.apply(documents);
            log.info("Split into {} chunk(s)", chunks.size());

            // 3. Save embedded chunks to VectorStore
            vectorStore.add(chunks);
            log.info("Successfully ingested {} chunk(s) into VectorStore", chunks.size());
        } catch (Exception e) {
            log.error("Failed to ingest URL: {}", url, e);
            throw new RuntimeException("Failed to ingest URL: " + url, e);
        }
    }
}

