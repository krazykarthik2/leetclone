package com.example.myapp.repository;

import com.example.myapp.model.Question;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {
    @Query("SELECT q FROM Question q WHERE (:query IS NULL OR LOWER(q.title) LIKE :query) " +
           "AND (:tag IS NULL OR :tag MEMBER OF q.tags)")
    Page<Question> search(@Param("query") String query, @Param("tag") String tag, Pageable pageable);

    @Query("SELECT DISTINCT t FROM Question q JOIN q.tags t")
    java.util.List<String> findAllTags();
}
