package com.posthistory.dto;

import com.posthistory.entity.Article;

import java.time.LocalDateTime;

public record ArticleDto(
        Long id,
        String title,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        int versionCount
) {
    public static ArticleDto from(Article a) {
        return new ArticleDto(
                a.getId(),
                a.getTitle(),
                a.getCreatedAt(),
                a.getUpdatedAt(),
                a.getVersions() == null ? 0 : a.getVersions().size()
        );
    }
}
