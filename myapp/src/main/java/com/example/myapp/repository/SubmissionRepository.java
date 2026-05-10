package com.example.myapp.repository;

import com.example.myapp.model.Submission;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SubmissionRepository extends JpaRepository<Submission, Long> {
    Page<Submission> findByUserIdOrderByTimestampDesc(Long userId, Pageable pageable);
    Page<Submission> findByQuestionIdOrderByTimestampDesc(Long questionId, Pageable pageable);
}
