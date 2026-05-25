package com.posthistory.service;

import com.posthistory.dto.ArticleCreateRequest;
import com.posthistory.dto.ArticleDto;
import com.posthistory.dto.ArticleVersionDto;
import com.posthistory.entity.Article;
import com.posthistory.entity.ArticleImage;
import com.posthistory.entity.ArticleVersion;
import com.posthistory.repository.ArticleRepository;
import com.posthistory.repository.ArticleVersionRepository;
import com.posthistory.util.HtmlSanitizer;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ArticleService {

    private final ArticleRepository articleRepository;
    private final ArticleVersionRepository versionRepository;

    public ArticleService(ArticleRepository articleRepository,
                          ArticleVersionRepository versionRepository) {
        this.articleRepository = articleRepository;
        this.versionRepository = versionRepository;
    }

    @Transactional
    public ArticleDto createArticle(ArticleCreateRequest req) {
        Article article = new Article();
        article.setTitle(HtmlSanitizer.stripHtml(req.title()));

        ArticleVersion version = new ArticleVersion();
        version.setContent(HtmlSanitizer.stripHtml(req.content()));
        version.setSummary(HtmlSanitizer.stripHtml(req.summary()));

        if (req.images() != null) {
            for (ArticleCreateRequest.ImageDto img : req.images()) {
                ArticleImage image = new ArticleImage();
                image.setUrl(img.url());
                image.setCaption(HtmlSanitizer.stripHtml(img.caption()));
                image.setPosition(img.position());
                version.addImage(image);
            }
        }

        article.addVersion(version);
        Article saved = articleRepository.save(article);
        return ArticleDto.from(saved);
    }

    @Transactional
    public ArticleVersionDto addVersion(Long articleId, ArticleCreateRequest req) {
        Article article = articleRepository.findById(articleId)
                .orElseThrow(() -> new EntityNotFoundException("Article not found: " + articleId));

        if (req.title() != null && !req.title().isBlank()) {
            article.setTitle(HtmlSanitizer.stripHtml(req.title()));
        }

        ArticleVersion version = new ArticleVersion();
        version.setContent(HtmlSanitizer.stripHtml(req.content()));
        version.setSummary(HtmlSanitizer.stripHtml(req.summary()));

        if (req.images() != null) {
            for (ArticleCreateRequest.ImageDto img : req.images()) {
                ArticleImage image = new ArticleImage();
                image.setUrl(img.url());
                image.setCaption(HtmlSanitizer.stripHtml(img.caption()));
                image.setPosition(img.position());
                version.addImage(image);
            }
        }

        article.addVersion(version);
        articleRepository.save(article);
        return ArticleVersionDto.from(version);
    }

    @Transactional(readOnly = true)
    public List<ArticleDto> listArticles() {
        return articleRepository.findAllByOrderByUpdatedAtDesc()
                .stream()
                .map(ArticleDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ArticleDto getArticle(Long id) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Article not found: " + id));
        return ArticleDto.from(article);
    }

    @Transactional(readOnly = true)
    public List<ArticleVersionDto> listVersions(Long articleId) {
        if (!articleRepository.existsById(articleId)) {
            throw new EntityNotFoundException("Article not found: " + articleId);
        }
        return versionRepository.findByArticleIdOrderByCreatedAtDesc(articleId)
                .stream()
                .map(ArticleVersionDto::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public ArticleVersionDto getVersion(Long versionId) {
        ArticleVersion v = versionRepository.findById(versionId)
                .orElseThrow(() -> new EntityNotFoundException("Version not found: " + versionId));
        return ArticleVersionDto.from(v);
    }
}
