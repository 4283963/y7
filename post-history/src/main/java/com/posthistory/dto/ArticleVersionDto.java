package com.posthistory.dto;

import com.posthistory.entity.ArticleImage;
import com.posthistory.entity.ArticleVersion;

import java.time.LocalDateTime;
import java.util.List;

public record ArticleVersionDto(
        Long id,
        Long articleId,
        String content,
        String summary,
        LocalDateTime createdAt,
        List<ImageDto> images
) {
    public record ImageDto(Long id, String url, String caption, Integer position) {}

    public static ArticleVersionDto from(ArticleVersion v) {
        List<ImageDto> images = v.getImages() == null ? List.of() :
                v.getImages().stream()
                        .map(ArticleVersionDto::toImageDto)
                        .toList();
        return new ArticleVersionDto(
                v.getId(),
                v.getArticle().getId(),
                v.getContent(),
                v.getSummary(),
                v.getCreatedAt(),
                images
        );
    }

    private static ImageDto toImageDto(ArticleImage i) {
        return new ImageDto(i.getId(), i.getUrl(), i.getCaption(), i.getPosition());
    }
}
