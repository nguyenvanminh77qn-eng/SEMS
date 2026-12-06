package com.sems.controller;

import java.util.concurrent.TimeUnit;

import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sems.service.EvidenceStorageService;
import com.sems.service.EvidenceStorageService.LoadedEvidence;

@RestController
@RequestMapping("/api/v1/public/evidence")
public class PublicEvidenceController {

    private final EvidenceStorageService storageService;

    public PublicEvidenceController(EvidenceStorageService storageService) {
        this.storageService = storageService;
    }

    @GetMapping("/{fileName}")
    public ResponseEntity<Resource> getEvidence(@PathVariable String fileName) {
        LoadedEvidence loaded = storageService.loadEvidenceImage(fileName);
        return ResponseEntity.ok()
                .contentType(loaded.mediaType())
                .cacheControl(CacheControl.maxAge(7, TimeUnit.DAYS).cachePublic())
                .body(loaded.resource());
    }
}
