package com.sems.service;

import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.file.Path;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockMultipartFile;

import com.sems.common.exception.BusinessException;
import com.sems.common.exception.ResourceNotFoundException;
import com.sems.service.EvidenceStorageService.LoadedEvidence;

class EvidenceStorageServiceTest {

    @TempDir
    Path tempDir;

    @Test
    void savesAndLoadsValidPngEvidence() throws Exception {
        EvidenceStorageService storage = new EvidenceStorageService(tempDir);
        byte[] pngBytes = new byte[] {
                (byte) 0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D
        };
        MockMultipartFile file = new MockMultipartFile("evidence", "photo.png", "image/png", pngBytes);

        String url = storage.saveEvidenceImage(file);
        assertTrue(url.startsWith("/api/v1/public/evidence/"));
        assertTrue(url.endsWith(".png"));

        String filename = url.substring("/api/v1/public/evidence/".length());
        LoadedEvidence loaded = storage.loadEvidenceImage(filename);
        assertEquals(MediaType.IMAGE_PNG, loaded.mediaType());
        assertArrayEquals(pngBytes, loaded.resource().getInputStream().readAllBytes());
    }

    @Test
    void rejectsNonImageContent() {
        EvidenceStorageService storage = new EvidenceStorageService(tempDir);
        MockMultipartFile fake = new MockMultipartFile("evidence", "hack.png", "image/png", "not-an-image".getBytes());

        BusinessException ex = assertThrows(BusinessException.class, () -> storage.saveEvidenceImage(fake));
        assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
    }

    @Test
    void rejectsUnsafeFilenameOnLoad() {
        EvidenceStorageService storage = new EvidenceStorageService(tempDir);

        assertThrows(ResourceNotFoundException.class, () -> storage.loadEvidenceImage("../secret.png"));
    }
}
