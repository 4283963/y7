-- MySQL schema for post_history

CREATE DATABASE IF NOT EXISTS post_history
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE post_history;

CREATE TABLE IF NOT EXISTS articles (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(200) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS article_versions (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    article_id BIGINT NOT NULL,
    content LONGTEXT NOT NULL,
    summary VARCHAR(500) NULL,
    created_at DATETIME NOT NULL,
    CONSTRAINT fk_versions_article FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE INDEX idx_versions_article_created ON article_versions (article_id, created_at DESC);

CREATE TABLE IF NOT EXISTS article_images (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    version_id BIGINT NOT NULL,
    url VARCHAR(1024) NOT NULL,
    caption VARCHAR(200) NULL,
    position INT NULL,
    CONSTRAINT fk_images_version FOREIGN KEY (version_id) REFERENCES article_versions(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
