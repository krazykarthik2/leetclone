package com.example.myapp.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Entity
@Table(name = "questions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Question {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    private Difficulty difficulty;

    @ElementCollection
    @CollectionTable(name = "question_tags", joinColumns = @JoinColumn(name = "question_id"))
    @Column(name = "tag")
    private Set<String> tags;

    @ElementCollection
    @CollectionTable(name = "question_topics", joinColumns = @JoinColumn(name = "question_id"))
    @Column(name = "topic")
    private Set<String> topics;

    @ElementCollection
    @CollectionTable(name = "question_languages", joinColumns = @JoinColumn(name = "question_id"))
    @Column(name = "language")
    private Set<String> allowedLanguages;

    @ElementCollection
    @CollectionTable(name = "question_dummy_code", joinColumns = @JoinColumn(name = "question_id"))
    @MapKeyColumn(name = "language")
    @Column(name = "code", columnDefinition = "TEXT")
    private Map<String, String> dummyCode;

    @ElementCollection
    @CollectionTable(name = "question_driver_code", joinColumns = @JoinColumn(name = "question_id"))
    @MapKeyColumn(name = "language")
    @Column(name = "code", columnDefinition = "TEXT")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Map<String, String> driverCode;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "use_driver_validation")
    private Boolean useDriverValidation = false;

    @OneToMany(mappedBy = "question", cascade = CascadeType.ALL, orphanRemoval = true)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private List<TestCase> testCases;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
