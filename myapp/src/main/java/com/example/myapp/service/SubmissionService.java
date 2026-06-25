package com.example.myapp.service;

import com.example.myapp.model.*;
import com.example.myapp.repository.QuestionRepository;
import com.example.myapp.repository.SubmissionRepository;
import com.example.myapp.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class SubmissionService {
    @Autowired
    private SubmissionRepository submissionRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private DockerExecutionEngine executionEngine;

    @Autowired
    private ObjectMapper objectMapper;

    public Submission submit(Long questionId, Long userId, String language, String code) {
        return submit(questionId, userId, language, code, "SUBMIT");
    }

    public Submission submit(Long questionId, Long userId, String language, String code, String type) {
        Question question = questionRepository.findById(questionId)
                .orElseThrow(() -> new RuntimeException("Question not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Submission submission = Submission.builder()
                .question(question)
                .user(user)
                .language(language)
                .code(code)
                .status(SubmissionStatus.PENDING)
                .type(type != null ? type : "SUBMIT")
                .build();

        submission = submissionRepository.save(submission);
        processSubmission(submission.getId());
        return submission;
    }

    @Async
    public void processSubmission(Long submissionId) {
        Submission submission = submissionRepository.findById(submissionId).orElse(null);
        if (submission == null) return;

        Question question = submission.getQuestion();
        List<TestCase> allTestCases = question.getTestCases();
        List<TestCase> testCasesToRun = allTestCases;

        if ("RUN".equals(submission.getType())) {
            testCasesToRun = allTestCases.stream().filter(TestCase::isExample).toList();
            if (testCasesToRun.isEmpty() && !allTestCases.isEmpty()) {
                testCasesToRun = List.of(allTestCases.get(0)); // Fallback to first case if no example
            }
        }

        SubmissionStatus finalStatus = SubmissionStatus.ACCEPTED;
        long totalExecutionTime = 0;
        List<TestCaseResult> detailedResults = new ArrayList<>();

        for (TestCase tc : testCasesToRun) {
            String driverCode = question.getDriverCode() != null ? question.getDriverCode().get(submission.getLanguage()) : null;
            DockerExecutionEngine.ExecutionResult result = executionEngine.execute(
                    submission.getLanguage(),
                    submission.getCode(),
                    driverCode,
                    tc.getInput(),
                    5000L // 5 seconds timeout
            );

            TestCaseResult tcResult = TestCaseResult.builder()
                    .input(tc.getInput())
                    .expectedOutput(tc.getExpectedOutput())
                    .actualOutput(result.getOutput())
                    .status(result.getStatus())
                    .error(result.getError())
                    .debugOutput(result.getDebugOutput())
                    .executionTime(result.getExecutionTime())
                    .build();

            totalExecutionTime += result.getExecutionTime() != null ? result.getExecutionTime() : 0;

            if (result.getStatus() != SubmissionStatus.ACCEPTED) {
                finalStatus = result.getStatus();
                detailedResults.add(tcResult);
                if ("SUBMIT".equals(submission.getType())) break;
                else continue;
            }

            // Validate output
            boolean isCorrect = false;
            String actualOutput = result.getOutput();
            
            if (Boolean.TRUE.equals(question.getUseDriverValidation())) {
                isCorrect = actualOutput != null && actualOutput.trim().toUpperCase().contains("VALID");
                // If VALID is printed, we might want to strip it to show only user output, 
                // but usually VALID is the *only* thing printed by the driver on success.
                // However, the user wants the "produced" output. 
                // Let's ensure if it is VALID, we treat it as correct but keep the output as is or 
                // potentially handle the case where the driver prints the result + VALID.
                if (isCorrect) {
                    actualOutput = actualOutput.replaceAll("(?i)VALID", "").trim();
                }
            } else if (tc.getResponseCheckerCode() != null && !tc.getResponseCheckerCode().isEmpty()) {
                isCorrect = checkWithCode(tc.getResponseCheckerCode(), actualOutput, tc.getExpectedOutput());
            } else {
                isCorrect = actualOutput != null && actualOutput.trim().equals(tc.getExpectedOutput().trim());
            }

            tcResult.setActualOutput(actualOutput);

            if (!isCorrect) {
                finalStatus = SubmissionStatus.WRONG_ANSWER;
                tcResult.setStatus(SubmissionStatus.WRONG_ANSWER);
                detailedResults.add(tcResult);
                if ("SUBMIT".equals(submission.getType())) break;
            } else {
                detailedResults.add(tcResult);
            }
        }

        try {
            submission.setDetailedResultsJson(objectMapper.writeValueAsString(detailedResults));
        } catch (Exception e) {
            // Log error
        }

        submission.setStatus(finalStatus);
        submission.setExecutionTime(totalExecutionTime / Math.max(1, testCasesToRun.size()));
        submissionRepository.save(submission);
    }

    private boolean checkWithCode(String checkerCode, String actualOutput, String expectedOutput) {
        // Placeholder for checker logic. 
        // In a full implementation, this would execute the checkerCode.
        return actualOutput.trim().equals(expectedOutput.trim());
    }

    public Page<Submission> getUserSubmissions(Long userId, Pageable pageable) {
        return submissionRepository.findByUserIdOrderByTimestampDesc(userId, pageable);
    }

    public Page<Submission> getQuestionSubmissions(Long questionId, Pageable pageable) {
        return submissionRepository.findByQuestionIdOrderByTimestampDesc(questionId, pageable);
    }

    public java.util.Optional<Submission> getSubmissionById(Long id) {
        return submissionRepository.findById(id);
    }
}
