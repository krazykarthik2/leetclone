package com.example.myapp.service;

import com.example.myapp.model.Question;
import com.example.myapp.model.TestCase;
import com.example.myapp.repository.QuestionRepository;
import com.example.myapp.repository.TestCaseRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class QuestionService {
    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private TestCaseRepository testCaseRepository;

    public Page<Question> getAllQuestions(String query, String tag, Pageable pageable) {
        String searchQuery = (query != null && !query.isEmpty()) ? "%" + query.toLowerCase() + "%" : null;
        String searchTag = (tag != null && !tag.isEmpty()) ? tag : null;
        return questionRepository.search(searchQuery, searchTag, pageable);
    }

    public java.util.List<String> getAllTags() {
        return questionRepository.findAllTags();
    }

    public Optional<Question> getQuestionById(Long id) {
        return questionRepository.findById(id);
    }

    @Transactional
    public Question createQuestion(Question question) {
        validateScaffolding(question);
        if (question.getTestCases() != null) {
            question.getTestCases().forEach(tc -> tc.setQuestion(question));
        }
        return questionRepository.save(question);
    }

    @Transactional
    public Question updateQuestion(Long id, Question questionDetails) {
        validateScaffolding(questionDetails);
        Question question = questionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Question not found"));
        question.setTitle(questionDetails.getTitle());
        question.setDescription(questionDetails.getDescription());
        question.setDifficulty(questionDetails.getDifficulty());
        question.setTags(questionDetails.getTags());
        question.setTopics(questionDetails.getTopics());
        question.setAllowedLanguages(questionDetails.getAllowedLanguages());
        question.setUseDriverValidation(questionDetails.getUseDriverValidation());
        question.setDummyCode(questionDetails.getDummyCode());
        question.setDriverCode(questionDetails.getDriverCode());
        return questionRepository.save(question);
    }

    @Transactional
    public void deleteQuestion(Long id) {
        questionRepository.deleteById(id);
    }

    @Transactional
    public TestCase addTestCase(Long questionId, TestCase testCase) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));
        testCase.setQuestion(question);
        return testCaseRepository.save(testCase);
    }

    private void validateScaffolding(Question question) {
        if (question.getAllowedLanguages() == null || question.getAllowedLanguages().isEmpty()) {
            return;
        }
        for (String lang : question.getAllowedLanguages()) {
            String dummy = question.getDummyCode() != null ? question.getDummyCode().get(lang) : null;
            String driver = question.getDriverCode() != null ? question.getDriverCode().get(lang) : null;
            if (dummy == null || dummy.trim().isEmpty()) {
                throw new IllegalArgumentException("Missing dummy code for language: " + lang);
            }
            if (driver == null || driver.trim().isEmpty()) {
                throw new IllegalArgumentException("Missing driver code for language: " + lang);
            }
        }
    }
}
