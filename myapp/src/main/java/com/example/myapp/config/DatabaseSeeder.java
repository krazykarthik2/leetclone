package com.example.myapp.config;

import com.example.myapp.model.Difficulty;
import com.example.myapp.model.Question;
import com.example.myapp.model.Role;
import com.example.myapp.model.TestCase;
import com.example.myapp.model.User;
import com.example.myapp.repository.QuestionRepository;
import com.example.myapp.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Component
public class DatabaseSeeder implements ApplicationRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private QuestionRepository questionRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(ApplicationArguments args) throws Exception {
        // 1. Seed Admin User
        if (!userRepository.existsByUsername("admin")) {
            User admin = User.builder()
                    .username("admin")
                    .email("admin@example.com")
                    .password(passwordEncoder.encode("admin@123"))
                    .role(Role.ADMIN)
                    .build();
            userRepository.save(admin);
            System.out.println("Seeded default admin user: admin / admin@123");
        }

        // 2. Seed Default Question (Two Sum)
        if (questionRepository.count() == 0) {
            Map<String, String> dummyCode = new HashMap<>();
            dummyCode.put("python", "def twoSum(nums, target):\n    # Write your code here\n    # e.g., print(\"debugging inside function\")\n    return []");
            dummyCode.put("java", "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your code here\n        // System.out.println(\"debugging inside function\");\n        return new int[]{};\n    }\n}");
            dummyCode.put("cpp", "#include <vector>\n#include <iostream>\n\nusing namespace std;\n\nclass Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your code here\n        // cout << \"debugging inside function\" << endl;\n        return {};\n    }\n};");

            Map<String, String> driverCode = new HashMap<>();
            driverCode.put("python", 
                "import sys\n" +
                "import json\n" +
                "\n" +
                "# Save original stdout\n" +
                "original_stdout = sys.stdout\n" +
                "# Redirect user prints to debug.out\n" +
                "sys.stdout = open('debug.out', 'w')\n" +
                "\n" +
                "# USER_CODE\n" +
                "\n" +
                "if __name__ == \"__main__\":\n" +
                "    try:\n" +
                "        line1 = sys.stdin.readline()\n" +
                "        line2 = sys.stdin.readline()\n" +
                "        if line1 and line2:\n" +
                "            nums = json.loads(line1)\n" +
                "            target = int(line2)\n" +
                "            result = twoSum(nums, target)\n" +
                "            \n" +
                "            # Restore stdout and write result to user.out\n" +
                "            sys.stdout = original_stdout\n" +
                "            with open('user.out', 'w') as f:\n" +
                "                f.write(json.dumps(sorted(result)))\n" +
                "    except Exception as e:\n" +
                "        sys.stdout = original_stdout\n" +
                "        raise e\n"
            );
            driverCode.put("java", 
                "import java.util.*;\n" +
                "import java.util.stream.*;\n" +
                "\n" +
                "public class Main {\n" +
                "    // USER_CODE\n" +
                "\n" +
                "    public static void main(String[] args) throws Exception {\n" +
                "        Scanner sc = new Scanner(System.in);\n" +
                "        if (!sc.hasNextLine()) return;\n" +
                "        String line1 = sc.nextLine();\n" +
                "        String[] parts = line1.substring(1, line1.length() - 1).split(\",\");\n" +
                "        int[] nums = Arrays.stream(parts).map(String::trim).mapToInt(Integer::parseInt).toArray();\n" +
                "        int target = Integer.parseInt(sc.nextLine());\n" +
                "        \n" +
                "        // Redirect stdout to debug.out\n" +
                "        java.io.PrintStream originalOut = System.out;\n" +
                "        java.io.PrintStream debugOut = new java.io.PrintStream(new java.io.FileOutputStream(\"debug.out\"));\n" +
                "        System.setOut(debugOut);\n" +
                "        \n" +
                "        try {\n" +
                "            Solution sol = new Solution();\n" +
                "            int[] result = sol.twoSum(nums, target);\n" +
                "            \n" +
                "            // Restore stdout\n" +
                "            System.setOut(originalOut);\n" +
                "            \n" +
                "            // Write result to user.out\n" +
                "            java.io.PrintWriter userOut = new java.io.PrintWriter(\"user.out\");\n" +
                "            Arrays.sort(result);\n" +
                "            userOut.println(\"[\" + result[0] + \",\" + result[1] + \"]\");\n" +
                "            userOut.close();\n" +
                "        } finally {\n" +
                "            debugOut.close();\n" +
                "            System.setOut(originalOut);\n" +
                "        }\n" +
                "    }\n" +
                "}"
            );
            driverCode.put("cpp", 
                "#include <iostream>\n" +
                "#include <vector>\n" +
                "#include <string>\n" +
                "#include <sstream>\n" +
                "#include <algorithm>\n" +
                "#include <fstream>\n" +
                "\n" +
                "// USER_CODE\n" +
                "\n" +
                "int main() {\n" +
                "    std::string line;\n" +
                "    if (!std::getline(std::cin, line)) return 0;\n" +
                "    \n" +
                "    if (line.front() == '[') line.erase(line.begin());\n" +
                "    if (line.back() == ']') line.pop_back();\n" +
                "    \n" +
                "    std::vector<int> nums;\n" +
                "    std::stringstream ss(line);\n" +
                "    std::string item;\n" +
                "    while (std::getline(ss, item, ',')) {\n" +
                "        nums.push_back(std::stoi(item));\n" +
                "    }\n" +
                "    \n" +
                "    int target;\n" +
                "    std::cin >> target;\n" +
                "\n" +
                "    // Redirect stdout to debug.out\n" +
                "    std::streambuf* coutBuf = std::cout.rdbuf();\n" +
                "    std::ofstream debugFile(\"debug.out\");\n" +
                "    std::cout.rdbuf(debugFile.rdbuf());\n" +
                "\n" +
                "    try {\n" +
                "        Solution sol;\n" +
                "        std::vector<int> result = sol.twoSum(nums, target);\n" +
                "\n" +
                "        // Restore stdout\n" +
                "        std::cout.rdbuf(coutBuf);\n" +
                "        debugFile.close();\n" +
                "\n" +
                "        // Write result to user.out\n" +
                "        std::ofstream userFile(\"user.out\");\n" +
                "        std::sort(result.begin(), result.end());\n" +
                "        userFile << \"[\" << result[0] << \",\" << result[1] << \"]\" << std::endl;\n" +
                "        userFile.close();\n" +
                "    } catch (...) {\n" +
                "        std::cout.rdbuf(coutBuf);\n" +
                "        debugFile.close();\n" +
                "        throw;\n" +
                "    }\n" +
                "    return 0;\n" +
                "}"
            );

            Question question = Question.builder()
                    .title("Two Sum")
                    .description("Given an array of integers `nums` and an integer `target`, return *indices of the two numbers such that they add up to `target`*.\n\nYou may assume that each input would have *exactly* one solution, and you may not use the same element twice.\n\nYou can return the answer in any order.")
                    .difficulty(Difficulty.EASY)
                    .tags(Set.of("Array", "Hash Table"))
                    .topics(Set.of("Coding"))
                    .allowedLanguages(Set.of("python", "java", "cpp"))
                    .dummyCode(dummyCode)
                    .driverCode(driverCode)
                    .useDriverValidation(false)
                    .build();

            List<TestCase> testCases = new ArrayList<>();
            testCases.add(TestCase.builder().input("[2,7,11,15]\n9").expectedOutput("[0,1]").isExample(true).question(question).build());
            testCases.add(TestCase.builder().input("[3,2,4]\n6").expectedOutput("[1,2]").isExample(true).question(question).build());
            testCases.add(TestCase.builder().input("[3,3]\n6").expectedOutput("[0,1]").isExample(false).question(question).build());
            
            question.setTestCases(testCases);
            questionRepository.save(question);
            System.out.println("Seeded Two Sum question successfully.");
        }
    }
}
