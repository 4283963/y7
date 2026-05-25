package com.posthistory.dto;

import java.util.List;

public record ArticleCreateRequest(
        String title,
        String content,
        String summary,
        List<ImageDto> images
) {
    public record ImageDto(String url, String caption, Integer position) {}
}
