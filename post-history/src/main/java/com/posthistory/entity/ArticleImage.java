package com.posthistory.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "article_images")
@Getter
@Setter
@NoArgsConstructor
public class ArticleImage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "version_id", nullable = false)
    private ArticleVersion version;

    @Column(nullable = false, length = 1024)
    private String url;

    @Column(length = 200)
    private String caption;

    private Integer position;
}
