package com.sems.controller;

import java.sql.Timestamp;
import java.util.List;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.sems.common.exception.ResourceNotFoundException;
import com.sems.common.response.ApiResponse;

@RestController
@RequestMapping("/api/v1/public/news")
public class PublicNewsController {

    private final JdbcTemplate jdbc;

    public PublicNewsController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    public record PublicNewsItem(
            Integer id,
            String title,
            String body,
            String image,
            String createdAt,
            String updatedAt,
            String author
    ) {}

    @GetMapping
    public ApiResponse<List<PublicNewsItem>> listPublicNews() {
        List<PublicNewsItem> rows = jdbc.query("""
                SELECT n.id,
                       n.title,
                       n.content AS body,
                       n.cover_data AS image,
                       n.created_at,
                       n.updated_at,
                       u.full_name AS author
                FROM admin_news n
                JOIN users u ON u.id = n.author_id
                ORDER BY n.created_at DESC, n.id DESC
                """, (rs, rowNum) -> {
            Timestamp created = rs.getTimestamp("created_at");
            Timestamp updated = rs.getTimestamp("updated_at");
            return new PublicNewsItem(
                    rs.getInt("id"),
                    rs.getString("title"),
                    rs.getString("body"),
                    rs.getString("image"),
                    created != null ? created.toLocalDateTime().toString() : null,
                    updated != null ? updated.toLocalDateTime().toString() : null,
                    rs.getString("author")
            );
        });
        return ApiResponse.ok(rows);
    }

    @GetMapping("/{id}")
    public ApiResponse<PublicNewsItem> getPublicNewsDetail(@PathVariable Integer id) {
        List<PublicNewsItem> rows = jdbc.query("""
                SELECT n.id,
                       n.title,
                       n.content AS body,
                       n.cover_data AS image,
                       n.created_at,
                       n.updated_at,
                       u.full_name AS author
                FROM admin_news n
                JOIN users u ON u.id = n.author_id
                WHERE n.id = ?
                """, (rs, rowNum) -> {
            Timestamp created = rs.getTimestamp("created_at");
            Timestamp updated = rs.getTimestamp("updated_at");
            return new PublicNewsItem(
                    rs.getInt("id"),
                    rs.getString("title"),
                    rs.getString("body"),
                    rs.getString("image"),
                    created != null ? created.toLocalDateTime().toString() : null,
                    updated != null ? updated.toLocalDateTime().toString() : null,
                    rs.getString("author")
            );
        }, id);
        if (rows.isEmpty()) {
            throw new ResourceNotFoundException("Không tìm thấy bài viết");
        }
        return ApiResponse.ok(rows.get(0));
    }
}