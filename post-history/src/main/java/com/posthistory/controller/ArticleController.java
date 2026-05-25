package com.posthistory.controller;

import com.posthistory.dto.ArticleCreateRequest;
import com.posthistory.dto.ArticleDto;
import com.posthistory.dto.ArticleVersionDto;
import com.posthistory.service.ArticleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/articles")
public class ArticleController {

    private final ArticleService articleService;

    public ArticleController(ArticleService articleService) {
        this.articleService = articleService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ArticleDto create(@Valid @RequestBody ArticleCreateRequest req) {
        return articleService.createArticle(req);
    }

    @GetMapping
    public List<ArticleDto> list() {
        return articleService.listArticles();
    }

    @GetMapping("/{id}")
    public ArticleDto get(@PathVariable Long id) {
        return articleService.getArticle(id);
    }

    @PostMapping("/{id}/versions")
    @ResponseStatus(HttpStatus.CREATED)
    public ArticleVersionDto addVersion(@PathVariable Long id,
                                        @Valid @RequestBody ArticleCreateRequest req) {
        return articleService.addVersion(id, req);
    }

    @GetMapping("/{id}/versions")
    public List<ArticleVersionDto> listVersions(@PathVariable Long id) {
        return articleService.listVersions(id);
    }

    @GetMapping("/versions/{versionId}")
    public ArticleVersionDto getVersion(@PathVariable Long versionId) {
        return articleService.getVersion(versionId);
    }
}
