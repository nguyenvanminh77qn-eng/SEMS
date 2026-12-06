package com.sems.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;
import java.util.regex.Pattern;

import org.springframework.core.io.ByteArrayResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.sems.common.exception.BusinessException;
import com.sems.common.exception.ResourceNotFoundException;

@Service
public class EvidenceStorageService {

    private static final long MAX_BYTES = 1_000_000L;
    private static final Pattern SAFE_FILENAME = Pattern.compile("^[a-f0-9-]{36}\\.(jpg|png|webp)$");

    private final Path evidenceDir;

    public EvidenceStorageService() {
        this(Path.of("uploads", "evidence"));
    }

    public EvidenceStorageService(Path evidenceDir) {
        this.evidenceDir = evidenceDir.toAbsolutePath().normalize();
    }

    public record LoadedEvidence(Resource resource, MediaType mediaType) {}

    public String saveEvidenceImage(MultipartFile file) {
        if (file == null || file.isEmpty()) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Vui lòng chọn ảnh minh chứng điểm danh");
        }
        if (file.getSize() > MAX_BYTES) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Ảnh minh chứng vượt quá dung lượng tối đa 1 MB");
        }
        byte[] bytes;
        try {
            bytes = file.getBytes();
        } catch (IOException ex) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Không đọc được tệp ảnh minh chứng");
        }
        String ext = detectImageExtension(bytes);
        if (ext == null) {
            throw new BusinessException(HttpStatus.BAD_REQUEST, "Chỉ chấp nhận ảnh hợp lệ (JPG, PNG, WEBP)");
        }
        String filename = UUID.randomUUID() + "." + ext;
        try {
            Files.createDirectories(evidenceDir);
            Files.write(evidenceDir.resolve(filename), bytes);
        } catch (IOException ex) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "Không thể lưu ảnh minh chứng lên máy chủ");
        }
        return "/api/v1/public/evidence/" + filename;
    }

    public LoadedEvidence loadEvidenceImage(String filename) {
        if (filename == null || !SAFE_FILENAME.matcher(filename).matches()) {
            throw new ResourceNotFoundException("Không tìm thấy ảnh minh chứng");
        }
        Path target = evidenceDir.resolve(filename).normalize();
        if (!target.startsWith(evidenceDir) || !Files.isRegularFile(target)) {
            throw new ResourceNotFoundException("Không tìm thấy ảnh minh chứng");
        }
        try {
            byte[] bytes = Files.readAllBytes(target);
            MediaType mediaType = filename.endsWith(".png") ? MediaType.IMAGE_PNG
                    : filename.endsWith(".webp") ? MediaType.parseMediaType("image/webp")
                    : MediaType.IMAGE_JPEG;
            return new LoadedEvidence(new ByteArrayResource(bytes), mediaType);
        } catch (IOException ex) {
            throw new BusinessException(HttpStatus.INTERNAL_SERVER_ERROR, "Không đọc được ảnh minh chứng");
        }
    }

    private static String detectImageExtension(byte[] bytes) {
        if (bytes.length >= 3
                && (bytes[0] & 0xFF) == 0xFF
                && (bytes[1] & 0xFF) == 0xD8
                && (bytes[2] & 0xFF) == 0xFF) {
            return "jpg";
        }
        if (bytes.length >= 8
                && (bytes[0] & 0xFF) == 0x89
                && bytes[1] == 0x50
                && bytes[2] == 0x4E
                && bytes[3] == 0x47
                && bytes[4] == 0x0D
                && bytes[5] == 0x0A
                && bytes[6] == 0x1A
                && bytes[7] == 0x0A) {
            return "png";
        }
        if (bytes.length >= 12
                && bytes[0] == 'R' && bytes[1] == 'I' && bytes[2] == 'F' && bytes[3] == 'F'
                && bytes[8] == 'W' && bytes[9] == 'E' && bytes[10] == 'B' && bytes[11] == 'P') {
            return "webp";
        }
        return null;
    }
}
