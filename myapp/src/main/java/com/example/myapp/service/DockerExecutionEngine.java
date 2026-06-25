package com.example.myapp.service;

import com.example.myapp.model.SubmissionStatus;
import com.github.dockerjava.api.DockerClient;
import com.github.dockerjava.api.async.ResultCallback;
import com.github.dockerjava.api.command.CreateContainerResponse;
import com.github.dockerjava.api.model.Frame;
import com.github.dockerjava.api.model.HostConfig;
import lombok.Builder;
import lombok.Data;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.util.concurrent.TimeUnit;

@Service
public class DockerExecutionEngine {
    @Autowired
    private DockerClient dockerClient;

    @Data
    @Builder
    public static class ExecutionResult {
        private SubmissionStatus status;
        private String output;
        private String error;
        private String debugOutput;
        private Long executionTime;
    }

    public ExecutionResult execute(String language, String code, String driverCode, String input, Long timeoutMs) {
        String finalCode = code;
        if (driverCode != null && !driverCode.isEmpty()) {
            if (driverCode.contains("// USER_CODE")) {
                finalCode = driverCode.replace("// USER_CODE", code);
            } else {
                finalCode = code + "\n" + driverCode;
            }
        }

        String fileName = getFileName(language);
        String image = getImage(language);
        String runCmd = getRunCommand(language, fileName);

        String containerId = null;
        try {
            HostConfig hostConfig = HostConfig.newHostConfig()
                    .withMemory(128 * 1024 * 1024L) // 128MB
                    .withMemorySwap(128 * 1024 * 1024L)
                    .withCpuQuota(50000L) // 0.5 CPU
                    .withNetworkMode("none");

            // Revised combined command: echo the code and input, then run
            String escapedCode = finalCode.replace("'", "'\\''");
            String escapedInput = (input != null ? input.replace("'", "'\\''") : "");
            String combinedCmd = "printf '%s' '" + escapedCode + "' > " + fileName + " && " +
                                 "printf '%s' '" + escapedInput + "' > input.txt && " +
                                 "touch user.out debug.out && " +
                                 "(" + runCmd + " < input.txt); EXIT_CODE=$?; " +
                                 "echo '===RESULT===' && cat user.out && " +
                                 "echo '===DEBUG===' && cat debug.out && " +
                                 "exit $EXIT_CODE";

            CreateContainerResponse container = dockerClient.createContainerCmd(image)
                    .withHostConfig(hostConfig)
                    .withWorkingDir("/tmp")
                    .withCmd("/bin/sh", "-c", combinedCmd)
                    .withUser("1000:1000")
                    .exec();
            
            containerId = container.getId();

            long startTime = System.currentTimeMillis();
            dockerClient.startContainerCmd(containerId).exec();

            boolean finished = dockerClient.waitContainerCmd(containerId)
                    .start()
                    .awaitCompletion(timeoutMs, TimeUnit.MILLISECONDS);

            long executionTime = System.currentTimeMillis() - startTime;

            if (!finished) {
                dockerClient.stopContainerCmd(containerId).exec();
                return ExecutionResult.builder().status(SubmissionStatus.TIME_LIMIT_EXCEEDED).executionTime(executionTime).build();
            }

            // Capture logs
            StringBuilder stdout = new StringBuilder();
            StringBuilder stderr = new StringBuilder();

            dockerClient.logContainerCmd(containerId)
                    .withStdOut(true)
                    .withStdErr(true)
                    .exec(new ResultCallback.Adapter<Frame>() {
                        @Override
                        public void onNext(Frame frame) {
                            if (frame.getStreamType() == com.github.dockerjava.api.model.StreamType.STDOUT) {
                                stdout.append(new String(frame.getPayload(), StandardCharsets.UTF_8));
                            } else if (frame.getStreamType() == com.github.dockerjava.api.model.StreamType.STDERR) {
                                stderr.append(new String(frame.getPayload(), StandardCharsets.UTF_8));
                            }
                        }
                    }).awaitCompletion(5, TimeUnit.SECONDS);

            Long exitCode = dockerClient.inspectContainerCmd(containerId).exec().getState().getExitCodeLong();

            String fullStdout = stdout.toString();
            String outputStr = "";
            String debugStr = "";

            int resultIdx = fullStdout.indexOf("===RESULT===");
            int debugIdx = fullStdout.indexOf("===DEBUG===");

            if (resultIdx != -1 && debugIdx != -1 && debugIdx > resultIdx) {
                int resultStart = resultIdx + 12;
                if (resultStart < fullStdout.length() && fullStdout.charAt(resultStart) == '\n') {
                    resultStart++;
                }
                outputStr = fullStdout.substring(resultStart, debugIdx).trim();

                int debugStart = debugIdx + 11;
                if (debugStart < fullStdout.length() && fullStdout.charAt(debugStart) == '\n') {
                    debugStart++;
                }
                debugStr = fullStdout.substring(debugStart).trim();

                String prefix = fullStdout.substring(0, resultIdx).trim();
                if (!prefix.isEmpty()) {
                    debugStr = prefix + "\n" + debugStr;
                    debugStr = debugStr.trim();
                }
            } else if (resultIdx != -1) {
                int resultStart = resultIdx + 12;
                if (resultStart < fullStdout.length() && fullStdout.charAt(resultStart) == '\n') {
                    resultStart++;
                }
                outputStr = fullStdout.substring(resultStart).trim();
                String prefix = fullStdout.substring(0, resultIdx).trim();
                debugStr = prefix;
            } else {
                outputStr = "";
                debugStr = fullStdout.trim();
            }

            SubmissionStatus status = (exitCode == 0) ? SubmissionStatus.ACCEPTED : SubmissionStatus.RUNTIME_ERROR;

            return ExecutionResult.builder()
                    .status(status)
                    .output(outputStr)
                    .debugOutput(debugStr)
                    .error(stderr.toString())
                    .executionTime(executionTime)
                    .build();

        } catch (Exception e) {
            return ExecutionResult.builder().status(SubmissionStatus.RUNTIME_ERROR).output(e.getMessage()).build();
        } finally {
            if (containerId != null) {
                try {
                    dockerClient.removeContainerCmd(containerId).withForce(true).exec();
                } catch (Exception ignored) {}
            }
        }
    }

    private String getFileName(String language) {
        return switch (language.toLowerCase()) {
            case "python" -> "solution.py";
            case "java" -> "Solution.java";
            case "c" -> "solution.c";
            case "c++" -> "solution.cpp";
            case "rust" -> "solution.rs";
            case "go" -> "solution.go";
            default -> "solution.txt";
        };
    }

    private String getImage(String language) {
        return switch (language.toLowerCase()) {
            case "python" -> "python:3.11-slim";
            case "java" -> "eclipse-temurin:21-jdk";
            case "c", "c++" -> "gcc:latest";
            case "rust" -> "rust:latest";
            case "go" -> "golang:latest";
            default -> "ubuntu:latest";
        };
    }

    private String getRunCommand(String language, String fileName) {
        return switch (language.toLowerCase()) {
            case "python" -> "python3 " + fileName;
            case "java" -> "javac " + fileName + " && java Solution";
            case "c" -> "gcc " + fileName + " -o solution && ./solution";
            case "c++" -> "g++ " + fileName + " -o solution && ./solution";
            case "rust" -> "rustc " + fileName + " -o solution && ./solution";
            case "go" -> "go run " + fileName;
            default -> "cat " + fileName;
        };
    }
}
