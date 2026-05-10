package com.example.myapp.controller;

import com.example.myapp.model.Question;
import com.example.myapp.model.TestCase;
import com.example.myapp.service.QuestionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/questions")
public class QuestionController {
    @Autowired
    private QuestionService questionService;

    @GetMapping
    public ResponseEntity<Page<Question>> getAllQuestions(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String tag,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size);
        return ResponseEntity.ok(questionService.getAllQuestions(query, tag, pageable));
    }

    @GetMapping("/tags")
    public ResponseEntity<java.util.List<String>> getAllTags() {
        return ResponseEntity.ok(questionService.getAllTags());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Question> getQuestionById(@PathVariable Long id) {
        return questionService.getQuestionById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<java.util.Map<String, Object>> getQuestionByIdAdmin(@PathVariable Long id) {
        return questionService.getQuestionById(id)
                .map(q -> {
                    java.util.Map<String, Object> response = new java.util.HashMap<>();
                    response.put("id", q.getId());
                    response.put("title", q.getTitle());
                    response.put("description", q.getDescription());
                    response.put("difficulty", q.getDifficulty());
                    response.put("tags", q.getTags());
                    response.put("topics", q.getTopics());
                    response.put("allowedLanguages", q.getAllowedLanguages());
                    response.put("useDriverValidation", q.getUseDriverValidation());
                    response.put("dummyCode", q.getDummyCode());
                    response.put("driverCode", q.getDriverCode());
                    response.put("testCases", q.getTestCases());
                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Question> createQuestion(@RequestBody Question question) {
        return ResponseEntity.ok(questionService.createQuestion(question));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Question> updateQuestion(@PathVariable Long id, @RequestBody Question question) {
        return ResponseEntity.ok(questionService.updateQuestion(id, question));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteQuestion(@PathVariable Long id) {
        questionService.deleteQuestion(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/testcases")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<TestCase> addTestCase(@PathVariable Long id, @RequestBody TestCase testCase) {
        return ResponseEntity.ok(questionService.addTestCase(id, testCase));
    }
}
